require('dotenv').config();
const fs = require('fs');
const mongoose = require('mongoose');
const pdf = require('c:/Users/munis/.gemini/antigravity/scratch/micro_video_learning/backend/node_modules/pdf-parse');
const connectDB = require('./config/db');
const School = require('./models/School');
const Faculty = require('./models/Faculty');

const knownDistricts = [
  'Anantapur', 'Chittoor', 'East Godavari', 'Guntur', 'Krishna', 'Kurnool', 
  'Nellore', 'Prakasam', 'Srikakulam', 'Visakhapatnam', 'Vizianagaram', 'West Godavari',
  'Kadapa'
];

const schoolKeywords = [
  'AP MODEL SCHOOL', 'AP MODEL', 'APMS', 
  'GIRLS HIGH SCHOOL', 'BOYS HIGH SCHOOL',
  'GOVT HS BOYS', 'GOVT HS GIRLS',
  'GOVT. HS BOYS', 'GOVT. HS GIRLS',
  'GOVT.HS BOYS', 'GOVT.HS GIRLS',
  'GOVT HIGH SCHOOL', 'GOVT. HIGH SCHOOL',
  'GOVT HS', 'GOVT. HS', 'GOVT.HS', 'GOVT',
  'HIGH SCHOOL', 'HIGH.SCHOOL',
  'Z.P.G.H.S', 'Z.P.H.S', 'Z.P. H.S', 'Z.P.HS', 'Z.P. HS', 'ZPOHS', 'ZPGIRLS', 'ZPHS', 'Z.P.', 'ZPP',
  'MPL.CORP HS', 'MPL.CORP', 'MPL HS', 'MPL. HS', 'MPL.HS', 'MPLHS', 'MPLUPS', 'MPL PS', 'MPL',
  'MPUPS', 'MPPS', 'MCHS', 'MCPS', 'MHS', 'GHS', 'SMC', 'SPGGHS', 'SRR', 'CRC', 'Mandal'
];

const TEACHER_NAMES = {
  'Mathematics':         ['A. Srinivasa Rao', 'K. Venkata Ramana', 'M. Satyanarayana', 'P. Prasad Raju', 'V. Lakshmi Narayana', 'B. Suresh Kumar'],
  'Physical Science':    ['T. Rama Krishna',  'B. Rajesh Kumar',   'S. Appala Naidu',  'G. Hari Krishna',  'D. Mallikarjuna Rao', 'R. Venkateswara Rao'],
  'Biological Science':  ['V. Padmaja',        'K. Sunitha',        'G. Anuradha',      'M. Kanaka Durga',  'P. Shanthi Kumari',   'S. Bhavani'],
  'Social Studies':      ['S. Veera Bhadrudu', 'K. Nageswara Rao',  'R. Chandrasekhar', 'J. Ramachandra Rao','P. Venkata Subbaiah', 'T. Subrahmanyam'],
};

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];

async function seed() {
  await connectDB();

  console.log('🗑  Clearing old schools and faculty...');
  await School.deleteMany({});
  await Faculty.deleteMany({});

  const pdfPath = 'C:/Users/munis/OneDrive/Attachments/Desktop/J11/ap govt school list.pdf';
  console.log('📖 Parsing school list PDF:', pdfPath);
  const dataBuffer = fs.readFileSync(pdfPath);
  const data = await pdf(dataBuffer);
  
  const lines = data.text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  console.log(`Parsed ${lines.length} lines from PDF. Extracting schools and mandals...`);

  let currentDistrict = 'Unknown';
  const mandalsByDistrict = {};
  knownDistricts.forEach(d => { mandalsByDistrict[d] = new Set(); });

  const parsedItems = [];
  const failedLines = [];

  // Pass 1: Parse with keywords
  for (const line of lines) {
    if (line.toLowerCase().includes('district') && line.toLowerCase().includes('mandal')) {
      continue; // Skip header
    }

    let districtFound = null;
    for (const dist of knownDistricts) {
      if (line.toLowerCase().startsWith(dist.toLowerCase())) {
        districtFound = dist;
        break;
      }
    }

    if (districtFound) {
      currentDistrict = districtFound;
    }

    let rest = line;
    if (districtFound) {
      rest = line.substring(districtFound.length).trim();
    }

    if (!rest || rest.length === 0) {
      continue;
    }

    let foundKeyword = null;
    let foundIndex = -1;

    for (const kw of schoolKeywords) {
      const idx = rest.indexOf(kw);
      if (idx !== -1) {
        if (foundIndex === -1 || idx < foundIndex) {
          foundIndex = idx;
          foundKeyword = kw;
        }
      }
    }

    if (foundIndex > 0) {
      const mandal = rest.substring(0, foundIndex).trim();
      const schoolName = rest.substring(foundIndex).trim();
      parsedItems.push({ district: currentDistrict, mandal, name: schoolName });
      if (currentDistrict !== 'Unknown') {
        mandalsByDistrict[currentDistrict].add(mandal);
      }
    } else {
      failedLines.push({ district: currentDistrict, rest });
    }
  }

  // Pass 1.5: Dynamic Prefix Detection
  const districtFails = {};
  failedLines.forEach(item => {
    if (!districtFails[item.district]) districtFails[item.district] = [];
    districtFails[item.district].push(item.rest);
  });

  for (const dist of knownDistricts) {
    const rests = districtFails[dist] || [];
    if (rests.length === 0) continue;

    const prefixCounts = {};
    for (const r of rests) {
      const maxLen = Math.min(r.length - 3, 20);
      for (let len = 4; len <= maxLen; len++) {
        const pref = r.substring(0, len);
        if (/^[A-Za-z. ]+$/.test(pref)) {
          prefixCounts[pref] = (prefixCounts[pref] || 0) + 1;
        }
      }
    }

    const commonPrefixes = Object.keys(prefixCounts)
      .filter(p => prefixCounts[p] >= 2)
      .sort((a, b) => b.length - a.length);

    commonPrefixes.forEach(pref => {
      mandalsByDistrict[dist].add(pref);
    });
  }

  // Pass 2: Fallback to known/detected mandals
  const parsedPass2 = [];
  const failedPass2 = [];

  for (const item of failedLines) {
    const { district, rest } = item;
    if (district === 'Unknown') {
      failedPass2.push(item);
      continue;
    }

    const mandals = Array.from(mandalsByDistrict[district]).sort((a, b) => b.length - a.length);
    let matchedMandal = null;

    for (const m of mandals) {
      if (rest.startsWith(m)) {
        matchedMandal = m;
        break;
      }
    }

    if (matchedMandal) {
      const schoolName = rest.substring(matchedMandal.length).trim();
      parsedPass2.push({ district, mandal: matchedMandal, name: schoolName });
    } else {
      failedPass2.push(item);
    }
  }

  // Pass 3: Mixed Case split
  const parsedPass3 = [];
  const finalFailed = [];

  for (const item of failedPass2) {
    const { district, rest } = item;
    const match = rest.match(/([a-z])([A-Z])/);
    if (match) {
      const mandal = rest.substring(0, match.index + 1).trim();
      const schoolName = rest.substring(match.index + 1).trim();
      parsedPass3.push({ district, mandal, name: schoolName });
    } else {
      finalFailed.push(item);
    }
  }

  const allParsedSchools = [...parsedItems, ...parsedPass2, ...parsedPass3]
    .filter(s => s.district !== 'Unknown' && s.mandal && s.name && s.name.length > 2);

  console.log(`Successfully parsed ${allParsedSchools.length} schools. (Failed/Skipped: ${finalFailed.length})`);

  console.log('💾 Batch inserting schools to MongoDB...');
  const schoolsToInsert = allParsedSchools.map((s, idx) => ({
    name: s.name,
    district: s.district,
    mandal: s.mandal,
    location: s.mandal,
    diseCode: '28' + String(100000000 + idx),
    type: 'Government'
  }));

  const savedSchools = await School.insertMany(schoolsToInsert);
  console.log(`Inserted ${savedSchools.length} schools.`);

  console.log('🎓 Generating designated faculty members...');
  const facultiesToInsert = [];
  for (const school of savedSchools) {
    for (const subj of SUBJECTS) {
      const pool = TEACHER_NAMES[subj];
      const tName = pool[Math.floor(Math.random() * pool.length)] + ` (${school.location})`;
      const email = `${tName.toLowerCase().replace(/[^a-z]/g, '')}@apgov.in`;
      facultiesToInsert.push({
        name: tName,
        subject: subj,
        school: school._id,
        email,
        qualification: (subj === 'Mathematics' || subj === 'Physical Science') ? 'M.Sc, B.Ed' : 'M.A, B.Ed',
        joiningYear: 2014 + Math.floor(Math.random() * 10)
      });
    }
  }

  console.log(`💾 Batch inserting ${facultiesToInsert.length} faculty members...`);
  const savedFaculties = await Faculty.insertMany(facultiesToInsert);
  console.log(`Successfully seeded database with ${savedSchools.length} schools and ${savedFaculties.length} faculty members.`);

  mongoose.connection.close();
}

seed().catch(err => {
  console.error('Seed error:', err);
  mongoose.connection.close();
});
