export const initializeSampleData = () => {
  // Initialize Daily Rhythms
  if (!localStorage.getItem('daily_rhythms')) {
    const sampleRhythms = [
      {
        id: '1',
        name: 'Morning Prayers',
        completedToday: false,
        lastCompleted: null,
        createdAt: new Date().toISOString()
      },
      {
        id: '2',
        name: 'Read Writings',
        completedToday: true,
        lastCompleted: new Date().toISOString(),
        createdAt: new Date().toISOString()
      },
      {
        id: '3',
        name: 'Connect with a friend',
        completedToday: false,
        lastCompleted: null,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('daily_rhythms', JSON.stringify(sampleRhythms));
  }

  // Initialize P-A-R Cycles
  if (!localStorage.getItem('par_cycles')) {
    const samplePARCycles = [
      {
        id: '1',
        book: 1,
        goal: 'Host a devotional gathering for neighbors',
        plan: 'I will organize a simple devotional gathering at my home, inviting 3-5 neighbors to share prayers and reflections together.',
        actions: [
          {
            id: '1-1',
            text: 'Create simple invitation cards',
            completed: true
          },
          {
            id: '1-2',
            text: 'Invite 5 neighbors personally',
            completed: false
          }
        ],
        reflection: '',
        isComplete: false,
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('par_cycles', JSON.stringify(samplePARCycles));
  }

  // Initialize Pods
  if (!localStorage.getItem('pods')) {
    const samplePods = [
      {
        id: 'sample-pod-123',
        name: 'Study Circle Friends',
        members: ['user-1', 'user-2'],
        createdBy: 'user-1',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('pods', JSON.stringify(samplePods));
  }

  // Initialize Pod Posts
  if (!localStorage.getItem('pod_posts')) {
    const samplePodPosts = [
      {
        id: '1',
        podId: 'sample-pod-123',
        userId: 'user-2',
        userName: 'Sarah',
        reflection: 'Just completed my first devotional gathering! It was beautiful to see neighbors connecting through prayer. Planning the next one for next month.',
        createdAt: new Date(Date.now() - 86400000).toISOString()
      }
    ];
    localStorage.setItem('pod_posts', JSON.stringify(samplePodPosts));
  }

  // Initialize Skills Bank Posts
  if (!localStorage.getItem('skills_bank_posts')) {
    const sampleSkillsPosts = [
      {
        id: '1',
        userId: 'user-3',
        userName: 'Michael',
        type: 'need',
        description: 'I need help with childcare for a study circle on Saturday afternoons',
        isActive: true,
        createdAt: new Date(Date.now() - 172800000).toISOString()
      },
      {
        id: '2',
        userId: 'user-4',
        userName: 'Emma',
        type: 'offer',
        description: 'I can offer 2 hours of graphic design help for devotional materials',
        isActive: true,
        createdAt: new Date(Date.now() - 259200000).toISOString()
      }
    ];
    localStorage.setItem('skills_bank_posts', JSON.stringify(sampleSkillsPosts));
  }
};