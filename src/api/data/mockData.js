// In-memory data store for mock setup
export const users = [
  {
    _id: 'mock_user_id',
    username: 'MockUser',
    email: 'mock@example.com',
    password: 'hashed_password',
    college: 'Mock University',
    reputation: 100,
    badges: ['Early Bird'],
    streak: 5,
    lastActive: new Date(),
    bio: 'I love learning and helping others!'
  }
];

export const questions = [
  {
    _id: 'q1',
    title: 'How to use React Context?',
    description: 'I am struggling with state management in React. Can someone explain Context API?',
    author: { _id: 'mock_user_id', username: 'MockUser', reputation: 100 },
    subject: 'Computer Science',
    tags: ['React', 'Frontend'],
    resolved: false,
    upvotes: [],
    createdAt: new Date()
  }
];

export const answers = [
  {
    _id: 'a1',
    content: 'Context API is great for global state. You wrap your app in a Provider...',
    author: { _id: 'mock_user_id', username: 'MockUser', reputation: 100 },
    question: 'q1',
    upvotes: [],
    isAccepted: false,
    createdAt: new Date()
  }
];

export const notes = [
  {
    _id: 'n1',
    title: 'Introduction to Algorithms',
    description: 'Comprehensive notes on sorting and searching algorithms.',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    author: { _id: 'mock_user_id', username: 'MockUser', reputation: 100 },
    subject: 'Computer Science',
    course: 'CS101',
    visibility: 'public',
    ratings: [],
    comments: [],
    createdAt: new Date()
  }
];

export const tutoringRequests = [
  {
    _id: 'tr1',
    subject: 'Mathematics',
    topic: 'Calculus',
    description: 'Need help with integration by parts.',
    student: { _id: 'mock_user_id', username: 'MockUser', reputation: 100 },
    status: 'pending',
    preferredTime: 'Tomorrow 4 PM',
    mode: 'online',
    createdAt: new Date()
  }
];

export const notifications = [
  {
    _id: 'notif1',
    recipient: 'mock_user_id',
    type: 'welcome',
    message: 'Welcome to the Student Academic Collaboration Platform!',
    read: false,
    createdAt: new Date()
  }
];
