// Run the server first (npm start), then in a second terminal: node test.js
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const BASE = 'http://localhost:5000/api/courses';

let passed = 0;
let failed = 0;

function check(name, condition, details = '') {
  if (condition) {
    passed++;
    console.log(`PASS  ${name}`);
  } else {
    failed++;
    console.log(`FAIL  ${name} ${details}`);
  }
}

async function call(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* empty body */ }
  return { status: res.status, data };
}

async function run() {
  const sample = {
    title: 'Intro to Express',
    description: 'Build APIs with Express and MongoDB',
    instructor: 'Dr. Nivin',
    price: 49.99,
    category: 'Web Development'
  };

  // 1. CREATE
  let r = await call('POST', BASE, sample);
  check('POST   create course -> 201', r.status === 201, `(got ${r.status})`);
  check('       enrolledStudents defaults to 0', r.data && r.data.enrolledStudents === 0);
  const id = r.data && r.data._id;
  if (!id) {
    console.log('\nCould not create a course, so the rest of the tests are skipped.');
    console.log('Check that the server is running and connected to MongoDB.');
    return;
  }

  // 2. CREATE with missing required field
  r = await call('POST', BASE, { description: 'no title' });
  check('POST   missing title -> 400', r.status === 400, `(got ${r.status})`);

  // 3. READ ALL
  r = await call('GET', BASE);
  check('GET    all courses -> 200', r.status === 200, `(got ${r.status})`);
  check('       response is an array containing our course',
    Array.isArray(r.data) && r.data.some(c => c._id === id));

  // 4. READ ONE
  r = await call('GET', `${BASE}/${id}`);
  check('GET    one course -> 200', r.status === 200, `(got ${r.status})`);
  check('       title matches', r.data && r.data.title === sample.title);

  // 5. UPDATE
  r = await call('PUT', `${BASE}/${id}`, { price: 29.99 });
  check('PUT    update price -> 200', r.status === 200, `(got ${r.status})`);
  check('       price is now 29.99', r.data && r.data.course && r.data.course.price === 29.99);

  // 6. UPDATE with invalid data (schema says price >= 0)
  r = await call('PUT', `${BASE}/${id}`, { price: -5 });
  check('PUT    negative price -> 400', r.status === 400, `(got ${r.status})`);

  // 7. BAD ID formats
  r = await call('GET', `${BASE}/not-a-real-id`);
  check('GET    malformed id -> 400', r.status === 400, `(got ${r.status})`);

  // 8. VALID id that does not exist
  r = await call('GET', `${BASE}/000000000000000000000000`);
  check('GET    unknown id -> 404', r.status === 404, `(got ${r.status})`);

  // 9. DELETE
  r = await call('DELETE', `${BASE}/${id}`);
  check('DELETE course -> 200', r.status === 200, `(got ${r.status})`);

  // 10. DELETE again (already gone)
  r = await call('DELETE', `${BASE}/${id}`);
  check('DELETE same course again -> 404', r.status === 404, `(got ${r.status})`);
}

run()
  .then(() => {
    console.log(`\n${passed} passed, ${failed} failed`);
    process.exit(failed === 0 ? 0 : 1);
  })
  .catch(err => {
    console.log('\nCould not reach the server. Is it running with npm start?');
    console.log(err.message);
    process.exit(1);
  });
