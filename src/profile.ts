export const profile = {
  name: 'Shashwat Ranjan',
  role: 'Software Developer · AI & Machine Learning',
  email: 'shashwatranjan345@gmail.com',
  linkedIn: 'https://www.linkedin.com/in/shashwat-ranjan2428/',
  github: 'https://github.com/colonel-01',
  leetcode: 'https://leetcode.com/u/__Farooq__/',
  resume: '/Shashwat-Ranjan-Resume.pdf',
}

export const navigation = [
  ['home', 'Home'],
  ['philosophy', 'Philosophy'], ['about', 'About'], ['skills', 'Skills'],
  ['work', 'Projects'], ['journey', 'Experience'], ['achievements', 'Achievements'], ['contact', 'Contact'],
] as const

export const projects = [
  {
    id: 'talent', name: 'TalentLens-AI', field: 'Applied AI',
    description: 'A candidate-fit score means little without an explanation. TalentLens compares a résumé with a job description, flags missing skills and recommends what to work on.',
    detail: 'I combined rule-based checks for skills and experience with semantic embeddings, then tested the classifier on 80 human-labeled résumé and job description pairs.',
    outcomes: [['85%', 'Accuracy'], ['0.82', 'Macro F1']],
    stack: ['LLMs', 'Embeddings', 'Weighted scoring'],
    source: profile.github + '/TalentLens-AI',
  },
  {
    id: 'traffic', name: 'PCAP Traffic Analyzer & DPI Engine', field: 'Network systems',
    description: 'Network captures mix traffic from different applications. This engine groups packets into flows and identifies applications using TLS SNI and HTTP Host headers.',
    detail: 'I built a multithreaded pipeline that distributes flows by hash and filters traffic by IP, application or domain.',
    outcomes: [['Filtered PCAP', 'Capture output'], ['Traffic statistics', 'Analysis output']],
    stack: ['C++17', 'Multithreading', 'TCP/IP', 'UDP'],
    source: profile.github + '/Multi-Threaded-PCAP-Traffic-Analyzer-and-DPI-Engine',
  },
] as const

export const journey = [
  {
    type: 'Education', date: 'Expected May 2028',
    title: 'B.E. in Machine Learning', place: 'BMS College of Engineering · Bengaluru, Karnataka',
    detail: 'CGPA: 8.6. Ranked in the top 1% by CGPA across my first two semesters.',
  },
  {
    type: 'Leadership', date: '2024 – Present',
    title: 'Technical Team Member', place: 'Gradient AI/ML Club · BMS College of Engineering',
    detail: 'I was the point of contact for a club event and helped with technical activities and promotion. Registrations increased by 25%.',
  },
  {
    type: 'Education', date: 'May 2024', title: 'Class XII · CBSE',
    place: 'Prarambhika · Patna, Bihar', detail: 'Final score: 88%',
  },
  {
    type: 'Education', date: 'June 2022', title: 'Class X · ICSE',
    place: 'St. Paul’s High School · Patna, Bihar', detail: 'Final score: 92.6%',
  },
] as const

export const skills = [
  ['Languages', ['C', 'C++', 'Python', 'JavaScript', 'SQL']],
  ['Web & APIs', ['React', 'HTML', 'CSS', 'FastAPI', 'Flask', 'Pydantic', 'PyMuPDF']],
  ['AI & retrieval', ['LangGraph', 'LangChain', 'RAG', 'Embeddings', 'Vector databases', 'Sentence Transformers', 'Groq API']],
  ['Databases & systems', ['MySQL', 'MongoDB', 'Linux', 'Multithreading', 'Concurrent programming', 'Socket programming', 'TCP/IP']],
  ['Computer science', ['Data structures & algorithms', 'Operating systems', 'Object-oriented programming', 'Computer networks', 'DBMS', 'Algorithm design & analysis']],
  ['Developer tools', ['Git', 'GitHub', 'VS Code', 'Cursor', 'Claude', 'Figma', 'Canva']],
] as const

export const achievements = [
  ['500+', 'DSA problems solved', 'Across coding platforms'],
  ['1600+', 'LeetCode rating', 'View my profile', profile.leetcode],
  ['1100+', 'Codeforces rating', 'Competitive programming'],
  ['Top 1%', 'Academic standing', 'By CGPA in my first two semesters'],
  ['Top 3', 'Coding contest', 'IEEE Computer Society Club'],
  ['Top 10', 'Hackathon', 'Among 100+ teams at PES IEEE Computer Society'],
] as const
