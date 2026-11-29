// Fills the platform with realistic DEMO data through the public API (gateway).
// Usage: docker compose up -d   then   node scripts/seed.mjs
// Safe to re-run: existing companies, drives, questions, tests and demo users are skipped.

const API = process.env.API_URL || 'http://localhost:4000/api';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@t.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '123456';
const DEMO_PASSWORD = 'Demo@123';

async function call(method, path, body, token) {
    const res = await fetch(`${API}${path}`, {
        method,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json = null;
    try {
        json = await res.json();
    } catch {
        /* non-JSON response */
    }
    return { status: res.status, ok: res.ok, json };
}

async function must(method, path, body, token) {
    const r = await call(method, path, body, token);
    if (!r.ok) throw new Error(`${method} ${path} failed (${r.status}): ${r.json?.message || 'no message'}`);
    return r.json.data;
}

async function listAll(path, token) {
    const items = [];
    for (let page = 1; page <= 200; page++) {
        const sep = path.includes('?') ? '&' : '?';
        const data = await must('GET', `${path}${sep}page=${page}&limit=20`, undefined, token);
        items.push(...data.items);
        if (data.items.length === 0 || items.length >= data.total) break;
    }
    return items;
}

const dateIn = (days) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

/* ------------------------------ DATA ------------------------------ */

const COMPANIES = [
    { name: 'Google', industry: 'Technology', website: 'https://careers.google.com', description: 'Search, cloud and consumer products.' },
    { name: 'Microsoft', industry: 'Technology', website: 'https://careers.microsoft.com', description: 'Software, cloud and developer tools.' },
    { name: 'Amazon', industry: 'E-commerce and Cloud', website: 'https://www.amazon.jobs', description: 'Online retail and AWS cloud services.' },
    { name: 'Adobe', industry: 'Software', website: 'https://careers.adobe.com', description: 'Creative, document and marketing software.' },
    { name: 'Flipkart', industry: 'E-commerce', website: 'https://www.flipkartcareers.com', description: 'India-focused online marketplace.' },
    { name: 'Zoho', industry: 'SaaS', website: 'https://www.zoho.com/careers', description: 'Business software suite.' },
    { name: 'TCS', industry: 'IT Services', website: 'https://www.tcs.com/careers', description: 'Global IT services and consulting.' },
    { name: 'Infosys', industry: 'IT Services', website: 'https://www.infosys.com/careers', description: 'Consulting, technology and outsourcing.' },
    { name: 'Wipro', industry: 'IT Services', website: 'https://careers.wipro.com', description: 'IT, consulting and business process services.' },
    { name: 'Accenture', industry: 'Consulting', website: 'https://www.accenture.com/in-en/careers', description: 'Professional services and technology consulting.' },
];

const ALL = ['CSE', 'IT', 'ECE', 'EEE', 'MECH'];

// All packages and eligibility rules below are made-up demo values.
const DRIVES = [
    { company: 'Microsoft', title: 'Software Engineer 2027', package: '32 LPA', location: 'Hyderabad', description: 'Full-time SDE role working on cloud services.', eligibility: { minCgpa: 8, branches: ['CSE', 'IT', 'ECE'], maxBacklogs: 0, requiredSkills: ['DSA', 'C++'] }, days: 3 },
    { company: 'Amazon', title: 'SDE Intern', package: '90,000/month', location: 'Bengaluru', description: 'Six-month internship with a pre-placement offer.', eligibility: { minCgpa: 7.5, branches: ['CSE', 'IT', 'ECE'], maxBacklogs: 0, requiredSkills: ['DSA', 'Java'] }, days: 9 },
    { company: 'Adobe', title: 'Product Engineer', package: '28 LPA', location: 'Noida', description: 'Build features for creative and document products.', eligibility: { minCgpa: 8, branches: ['CSE', 'IT'], maxBacklogs: 0, requiredSkills: ['DSA', 'C++'] }, days: 21 },
    { company: 'Flipkart', title: 'Backend Engineer', package: '24 LPA', location: 'Bengaluru', description: 'Work on order and catalogue services at scale.', eligibility: { minCgpa: 7.5, branches: ['CSE', 'IT'], maxBacklogs: 0, requiredSkills: ['SQL', 'Node'] }, days: 14 },
    { company: 'Zoho', title: 'Member Technical Staff', package: '9 LPA', location: 'Chennai', description: 'Product development across the Zoho suite.', eligibility: { minCgpa: 6.5, branches: ALL, maxBacklogs: 1, requiredSkills: [] }, days: 30 },
    { company: 'TCS', title: 'Digital Engineer', package: '7 LPA', location: 'Pune', description: 'Digital transformation projects for global clients.', eligibility: { minCgpa: 6, branches: ALL, maxBacklogs: 2, requiredSkills: [] }, days: 45 },
    { company: 'Infosys', title: 'Systems Engineer', package: '6.5 LPA', location: 'Mysuru', description: 'Training programme followed by project allocation.', eligibility: { minCgpa: 6, branches: ALL, maxBacklogs: 1, requiredSkills: [] }, days: 38 },
    { company: 'Wipro', title: 'Project Engineer', package: '6.5 LPA', location: 'Bengaluru', description: 'Software delivery roles across industries.', eligibility: { minCgpa: 6, branches: ALL, maxBacklogs: 1, requiredSkills: [] }, days: 52 },
    { company: 'Accenture', title: 'Associate Software Engineer', package: '4.5 LPA', location: 'Mumbai', description: 'Application development and support.', eligibility: { minCgpa: 6, branches: ['CSE', 'IT', 'ECE'], maxBacklogs: 1, requiredSkills: [] }, days: 25 },
    { company: 'Google', title: 'STEP Intern 2027', package: '1,00,000/month', location: 'Bengaluru', description: 'Student Training in Engineering Program for pre-final years.', eligibility: { minCgpa: 8.5, branches: ['CSE', 'IT'], maxBacklogs: 0, requiredSkills: ['DSA', 'Python'] }, days: 60 },
    { company: 'Microsoft', title: 'Data Analyst Intern', package: '60,000/month', location: 'Remote', description: 'Analytics internship on product telemetry.', eligibility: { minCgpa: 7, branches: ['CSE', 'IT', 'ECE'], maxBacklogs: 0, requiredSkills: ['SQL', 'Python'] }, days: 17 },
    { company: 'Amazon', title: 'Cloud Support Associate', package: '12 LPA', location: 'Chennai', description: 'Support engineers for AWS customers.', eligibility: { minCgpa: 7, branches: ['CSE', 'IT', 'ECE'], maxBacklogs: 1, requiredSkills: ['Linux', 'SQL'] }, days: 2, status: 'closed' },
];

const q = (type, difficulty, topic, title, options, answer, explanation) => ({
    type, difficulty, topic, title, options, correctAnswer: options[answer], explanation,
});

const QUESTIONS = [
    // ---- DSA ----
    q('DSA', 'easy', 'Arrays', 'What is the time complexity of accessing an element in an array by its index?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Arrays are stored in contiguous memory, so the address of any index is computed directly.'),
    q('DSA', 'medium', 'Arrays', 'Using the two-pointer technique on a sorted array, what is the typical time complexity of finding a pair with a given sum?', ['O(n²)', 'O(n log n)', 'O(n)', 'O(log n)'], 2, 'The pointers move inward from both ends and each element is visited at most once.'),
    q('DSA', 'easy', 'Arrays', 'Which operation on a dynamic array (such as Java\'s ArrayList) has amortized O(1) cost?', ['Insert at the front', 'Append at the end', 'Insert in the middle', 'Delete from the middle'], 1, 'Resizing is occasional, so appends average out to constant time, while front and middle inserts shift elements.'),
    q('DSA', 'easy', 'Sorting', 'Which sorting algorithm has O(n log n) worst-case time and needs O(n) extra space?', ['Merge Sort', 'Quick Sort', 'Bubble Sort', 'Insertion Sort'], 0, 'Merge sort always splits evenly and uses an auxiliary array to merge the halves.'),
    q('DSA', 'medium', 'Sorting', 'What is the worst-case time complexity of Quick Sort?', ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], 1, 'With consistently bad pivots, such as an already sorted array with a first-element pivot, the partitions are unbalanced.'),
    q('DSA', 'easy', 'Searching', 'Binary search requires the input to be:', ['Sorted', 'Of even length', 'Free of duplicates', 'Stored in a linked list'], 0, 'Binary search discards half the range by comparing with the middle element, which only works on sorted data.'),
    q('DSA', 'easy', 'Stacks and Queues', 'Which data structure follows LIFO order?', ['Queue', 'Stack', 'Priority queue', 'Heap'], 1, 'The last element pushed onto a stack is the first one popped.'),
    q('DSA', 'medium', 'Stacks and Queues', 'Which data structure is typically used to check for balanced parentheses in an expression?', ['Queue', 'Stack', 'Hash table', 'Binary tree'], 1, 'Each opening bracket is pushed and matched against the top of the stack when a closing bracket arrives.'),
    q('DSA', 'medium', 'Linked Lists', 'How can you detect a cycle in a singly linked list using O(1) extra space?', ['Store visited nodes in a hash set', 'Floyd\'s tortoise and hare (slow and fast pointers)', 'Sort the list first', 'Reverse the list twice'], 1, 'If a cycle exists, the fast pointer eventually catches up with the slow pointer.'),
    q('DSA', 'easy', 'Trees', 'Which traversal of a Binary Search Tree visits the nodes in ascending order?', ['Preorder', 'Inorder', 'Postorder', 'Level order'], 1, 'Inorder visits the left subtree, then the node, then the right subtree, which gives sorted order for a BST.'),
    q('DSA', 'medium', 'Trees', 'What is the maximum number of nodes in a binary tree of height h, if a single node has height 0?', ['2^h', '2^(h+1) − 1', '2h + 1', 'h²'], 1, 'A full tree has 1 + 2 + 4 + … + 2^h = 2^(h+1) − 1 nodes.'),
    q('DSA', 'easy', 'Graphs', 'Which algorithm finds shortest paths from a source in a graph with non-negative edge weights?', ['Dijkstra\'s algorithm', 'Kruskal\'s algorithm', 'Depth-first search', 'Topological sort'], 0, 'Dijkstra repeatedly expands the closest unvisited vertex, which is correct when no weights are negative.'),
    q('DSA', 'medium', 'Graphs', 'What is the time complexity of BFS on a graph with V vertices and E edges, using an adjacency list?', ['O(V)', 'O(E)', 'O(V + E)', 'O(V × E)'], 2, 'Every vertex is enqueued once and every edge is examined once.'),
    q('DSA', 'hard', 'Dynamic Programming', 'What is the time complexity of the standard dynamic programming solution to 0/1 knapsack with n items and capacity W?', ['O(n + W)', 'O(n × W)', 'O(2^n)', 'O(n log W)'], 1, 'The table has n × W states and each one is computed in constant time.'),
    q('DSA', 'hard', 'Heaps', 'What is the time complexity of building a binary heap from an array of n elements with the bottom-up method?', ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], 0, 'Most nodes are near the leaves and sift down very little, which sums to O(n).'),
    q('DSA', 'medium', 'Hashing', 'What is the average-case time complexity of a lookup in a hash table with a good hash function?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 0, 'A good hash spreads keys evenly, so each bucket holds a constant number of entries on average.'),
    // ---- Aptitude ----
    q('Aptitude', 'easy', 'Percentages', 'A shirt priced at 800 is sold at a 25% discount. What is the selling price?', ['600', '650', '700', '200'], 0, '25% of 800 is 200, so the price is 800 − 200 = 600.'),
    q('Aptitude', 'medium', 'Time and Work', 'A can finish a job in 12 days and B in 18 days. Working together, how many days will they take?', ['7.2', '8', '9', '10'], 0, 'Combined rate = 1/12 + 1/18 = 5/36 per day, so the job takes 36/5 = 7.2 days.'),
    q('Aptitude', 'medium', 'Speed and Distance', 'A 150 m long train crosses a pole in 10 seconds. What is its speed in km/h?', ['45', '54', '60', '72'], 1, 'Speed = 150/10 = 15 m/s, and multiplying by 18/5 gives 54 km/h.'),
    q('Aptitude', 'easy', 'Profit and Loss', 'An article bought for 500 is sold for 600. What is the profit percentage?', ['10%', '15%', '20%', '25%'], 2, 'The profit is 100 on a cost of 500, so 100/500 × 100 = 20%.'),
    q('Aptitude', 'medium', 'Probability', 'Two fair coins are tossed. What is the probability of getting exactly one head?', ['1/4', '1/2', '3/4', '1'], 1, 'The outcomes HT and TH are 2 of the 4 equally likely outcomes.'),
    q('Aptitude', 'hard', 'Permutations', 'In how many ways can the letters of the word LEVEL be arranged?', ['30', '60', '120', '24'], 0, '5! / (2! × 2!) = 120 / 4 = 30, because L and E each repeat twice.'),
    q('Aptitude', 'easy', 'Number Series', 'Find the next number in the series: 2, 6, 12, 20, 30, ?', ['40', '42', '44', '36'], 1, 'The differences are 4, 6, 8, 10, so the next difference is 12 and 30 + 12 = 42.'),
    q('Aptitude', 'medium', 'Blood Relations', 'Pointing to a man, Riya says, "He is the son of my mother\'s only brother." How is the man related to Riya?', ['Brother', 'Cousin', 'Uncle', 'Nephew'], 1, 'Her mother\'s brother is her maternal uncle, and his son is her cousin.'),
    q('Aptitude', 'medium', 'Coding-Decoding', 'If CAT is written as DBU in a certain code, how is DOG written?', ['EPH', 'EOH', 'DPH', 'EPG'], 0, 'Each letter is shifted one place forward: D→E, O→P, G→H.'),
    q('Aptitude', 'easy', 'Verbal Ability', 'Choose the word closest in meaning to BENEVOLENT.', ['Kind', 'Hostile', 'Careless', 'Greedy'], 0, 'Benevolent means well-meaning and kindly.'),
    q('Aptitude', 'easy', 'Verbal Ability', 'Choose the grammatically correct sentence.', ['Each of the students have submitted the form.', 'Each of the students has submitted the form.', 'Each of the students are submitting the form.', 'Each of the students were submitted the form.'], 1, '"Each" is singular, so it takes the singular verb "has".'),
    // ---- Interview ----
    q('Interview', 'easy', 'DBMS', 'Which SQL clause is used to filter groups after aggregation?', ['WHERE', 'HAVING', 'GROUP BY', 'ORDER BY'], 1, 'WHERE filters rows before grouping, while HAVING filters groups after the aggregate functions are applied.'),
    q('Interview', 'medium', 'DBMS', 'Which normal form removes partial dependencies on a composite primary key?', ['1NF', '2NF', '3NF', 'BCNF'], 1, 'Second normal form requires every non-key attribute to depend on the whole key, not just part of it.'),
    q('Interview', 'medium', 'DBMS', 'In the ACID properties of transactions, what does the "I" stand for?', ['Integrity', 'Isolation', 'Indexing', 'Idempotence'], 1, 'Isolation means concurrent transactions do not see each other\'s intermediate states.'),
    q('Interview', 'medium', 'Operating Systems', 'Which of the following is NOT a necessary condition for deadlock?', ['Mutual exclusion', 'Hold and wait', 'Preemption', 'Circular wait'], 2, 'The four conditions are mutual exclusion, hold and wait, no preemption and circular wait. Being able to preempt resources would prevent deadlock.'),
    q('Interview', 'easy', 'Operating Systems', 'Which scheduling algorithm can starve long processes?', ['Round Robin', 'First Come First Served', 'Shortest Job First', 'Priority scheduling with aging'], 2, 'SJF keeps choosing short jobs, so a long job can wait indefinitely if short jobs keep arriving.'),
    q('Interview', 'medium', 'Computer Networks', 'Which protocol is connection-oriented and guarantees ordered delivery?', ['UDP', 'TCP', 'IP', 'ICMP'], 1, 'TCP sets up a connection with a handshake and uses sequence numbers and acknowledgements.'),
    q('Interview', 'easy', 'Computer Networks', 'Which layer of the OSI model is responsible for routing packets between networks?', ['Data Link', 'Network', 'Transport', 'Session'], 1, 'The Network layer (IP) handles logical addressing and routing.'),
    q('Interview', 'easy', 'OOP', 'Which OOP principle lets a subclass provide its own implementation of a method defined in its parent class?', ['Encapsulation', 'Polymorphism', 'Abstraction', 'Composition'], 1, 'Method overriding is runtime polymorphism: the version that runs depends on the object\'s actual type.'),
    q('Interview', 'medium', 'Web Development', 'In React, which hook is used to run side effects such as data fetching after render?', ['useState', 'useEffect', 'useMemo', 'useRef'], 1, 'useEffect runs after rendering and is where subscriptions and data fetching belong.'),
    q('Interview', 'medium', 'Web Development', 'What does the HTTP status code 401 indicate?', ['Forbidden', 'Unauthorized: credentials are missing or invalid', 'Not Found', 'Internal Server Error'], 1, '401 means the request lacks valid authentication, while 403 means the user is authenticated but not allowed.'),
    q('Interview', 'medium', 'JavaScript', 'What does console.log(typeof null) print in JavaScript?', ['"null"', '"object"', '"undefined"', '"number"'], 1, 'This is a long-standing quirk of the language: typeof null returns "object".'),
];

const TESTS = [
    { title: 'DSA Fundamentals', description: 'Core data structures and complexity, easy to medium.', duration: 20, pick: (x) => x.type === 'DSA' && x.difficulty !== 'hard' },
    { title: 'Advanced DSA Challenge', description: 'Medium and hard DSA questions.', duration: 20, pick: (x) => x.type === 'DSA' && x.difficulty !== 'easy' },
    { title: 'Aptitude Practice Set', description: 'Quantitative, logical and verbal ability.', duration: 20, pick: (x) => x.type === 'Aptitude' },
    { title: 'Technical Interview Prep', description: 'DBMS, OS, networks, OOP and web basics.', duration: 15, pick: (x) => x.type === 'Interview' },
    { title: 'Full-Length Mock Test', description: 'A mixed paper across all sections.', duration: 30, pick: (x, i) => i % 2 === 0 },
];

const STUDENTS = [
    { name: 'Aarav Sharma', email: 'aarav@demo.com', branch: 'CSE', cgpa: 8.9, backlogs: 0, skills: ['DSA', 'Java', 'Python', 'SQL', 'C++'] },
    { name: 'Meera Iyer', email: 'meera@demo.com', branch: 'IT', cgpa: 8.1, backlogs: 0, skills: ['JavaScript', 'React', 'Node', 'SQL'] },
    { name: 'Rohan Verma', email: 'rohan@demo.com', branch: 'ECE', cgpa: 7.2, backlogs: 1, skills: ['C', 'Python', 'Embedded'] },
    { name: 'Sneha Patil', email: 'sneha@demo.com', branch: 'CSE', cgpa: 6.4, backlogs: 0, skills: ['Java', 'SQL'] },
    { name: 'Kabir Singh', email: 'kabir@demo.com', branch: 'MECH', cgpa: 6.8, backlogs: 2, skills: ['CAD'] },
];

/* ------------------------------ SEED ------------------------------ */

async function main() {
    const login = await must('POST', '/auth/login', { email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    if (login.user.role !== 'admin') throw new Error(`${ADMIN_EMAIL} is not an admin account`);
    const admin = login.token;
    console.log('Logged in as admin. Seeding...\n');

    // Companies
    const companyId = new Map((await listAll('/companies', admin)).map((c) => [c.name, c._id]));
    let n = 0;
    for (const c of COMPANIES) {
        if (companyId.has(c.name)) continue;
        const created = await must('POST', '/companies', c, admin);
        companyId.set(c.name, created._id);
        n++;
    }
    console.log(`Companies: ${n} created, ${COMPANIES.length - n} already existed`);

    // Drives
    const driveTitles = new Set((await listAll('/drives', admin)).map((d) => d.title));
    n = 0;
    for (const d of DRIVES) {
        if (driveTitles.has(d.title)) continue;
        await must('POST', '/drives', {
            companyId: companyId.get(d.company),
            title: d.title,
            description: d.description,
            package: d.package,
            location: d.location,
            eligibility: d.eligibility,
            applicationDeadline: dateIn(d.days),
            status: d.status || 'open',
        }, admin);
        n++;
    }
    console.log(`Drives: ${n} created, ${DRIVES.length - n} already existed`);

    // Questions
    const existingQ = new Map((await listAll('/questions', admin)).map((x) => [x.title, x._id]));
    const qId = new Map();
    n = 0;
    for (const item of QUESTIONS) {
        if (existingQ.has(item.title)) {
            qId.set(item.title, existingQ.get(item.title));
            continue;
        }
        const created = await must('POST', '/questions', item, admin);
        qId.set(item.title, created._id);
        n++;
    }
    console.log(`Questions: ${n} created, ${QUESTIONS.length - n} already existed`);

    // Tests
    const existingT = new Set((await listAll('/tests', admin)).map((t) => t.title));
    n = 0;
    for (const t of TESTS) {
        if (existingT.has(t.title)) continue;
        const questions = QUESTIONS.filter((x, i) => t.pick(x, i)).map((x) => qId.get(x.title));
        await must('POST', '/tests', { title: t.title, description: t.description, duration: t.duration, questions }, admin);
        n++;
    }
    console.log(`Tests: ${n} created, ${TESTS.length - n} already existed`);

    // Demo students (register, or log in if they already exist) and their profiles
    const demoIds = new Set();
    const students = [];
    for (const s of STUDENTS) {
        let r = await call('POST', '/auth/register', { name: s.name, email: s.email, password: DEMO_PASSWORD });
        if (r.status === 409) r = await call('POST', '/auth/login', { email: s.email, password: DEMO_PASSWORD });
        if (!r.ok) throw new Error(`Could not create or log in ${s.email}: ${r.json?.message}`);
        const { token, user } = r.json.data;
        demoIds.add(String(user.id));
        await must('PUT', '/users/me', {
            name: s.name, branch: s.branch, cgpa: s.cgpa, backlogs: s.backlogs, skills: s.skills, graduationYear: 2027,
        }, token);
        students.push({ token });
    }
    console.log(`Demo students: ${STUDENTS.length} ready (password ${DEMO_PASSWORD})`);

    // Applications: each student tries every open drive; the real eligibility check decides
    const openDrives = await listAll('/drives?status=open', admin);
    let applied = 0;
    let skipped = 0;
    for (const { token } of students) {
        for (const d of openDrives) {
            const r = await call('POST', `/drives/${d._id}/apply`, undefined, token);
            if (r.status === 201) applied++;
            else if (r.status === 400) skipped++; // ineligible or closed
            else if (r.status !== 409) throw new Error(`Apply failed (${r.status}): ${r.json?.message}`);
        }
    }
    console.log(`Applications: ${applied} created, ${skipped} blocked by eligibility or deadline`);

    // Spread the demo applications across statuses so the admin pages look alive
    const rotation = ['Applied', 'Shortlisted', 'Applied', 'Interview', 'Selected', 'Rejected', 'Shortlisted'];
    const apps = (await listAll('/applications', admin)).filter((a) => demoIds.has(String(a.userId)));
    let changed = 0;
    for (const [i, a] of apps.entries()) {
        const target = rotation[i % rotation.length];
        if (a.status === 'Applied' && target !== 'Applied') {
            await must('PUT', `/applications/${a._id}/status`, { status: target }, admin);
            changed++;
        }
    }
    console.log(`Statuses: ${changed} applications moved along the pipeline`);
    console.log('\nDone.');
}

main().catch((e) => {
    console.error('\nSeed failed:', e.message);
    process.exit(1);
});