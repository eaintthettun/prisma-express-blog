const { randomBytes } = require('node:crypto');
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const prisma = new PrismaClient();
const slugOptions = { lower: true, strict: true };

const categoryData = [
  {
    name: 'Business',
    topics: ['Entrepreneurship', 'Freelancing', 'Small Business', 'Startups', 'Venture Capital'],
  },
  {
    name: 'Technology',
    topics: ['Artificial Intelligence', 'Programming', 'Data Science', 'Cybersecurity', 'Gadgets'],
  },
  {
    name: 'Self Improvement',
    topics: ['Productivity', 'Mindfulness', 'Motivation', 'Habits', 'Time Management'],
  },
  {
    name: 'Writing',
    topics: ['Blogging', 'Creative Writing', 'Poetry', 'Screenwriting', 'Journalism'],
  },
  {
    name: 'Finance',
    topics: ['Personal Finance', 'Investing', 'Crypto', 'Financial Planning', 'Stock Market'],
  },
  {
    name: 'Design',
    topics: ['UI/UX', 'Web Design', 'Typography', 'Branding', 'Graphic Design'],
  },
  {
    name: 'Education',
    topics: ['Online Learning', 'Study Tips', 'Teaching', 'EdTech', 'Learning Languages'],
  },
];

const authors = [
  {
    name: 'Maya Chen', email: 'maya.chen@example.com', city: 'Singapore', country: 'Singapore',
    jobPosition: 'Product Designer', company: 'Northstar Studio',
    bio: 'Maya writes about thoughtful product design, creative routines, and making technology feel more human.',
  },
  {
    name: 'Jordan Williams', email: 'jordan.williams@example.com', city: 'London', country: 'United Kingdom',
    jobPosition: 'Independent Writer', company: 'Field Notes',
    bio: 'Jordan is an independent writer exploring the small habits and systems that make creative work sustainable.',
  },
  {
    name: 'Amara Okafor', email: 'amara.okafor@example.com', city: 'Lagos', country: 'Nigeria',
    jobPosition: 'Founder', company: 'Brightside Works',
    bio: 'Amara shares practical lessons from building a small business with a generous community and a clear purpose.',
  },
  {
    name: 'Leo Martinez', email: 'leo.martinez@example.com', city: 'Madrid', country: 'Spain',
    jobPosition: 'Software Engineer', company: 'Open Path',
    bio: 'Leo writes about building useful software, learning in public, and the often invisible work behind side projects.',
  },
  {
    name: 'Nina Patel', email: 'nina.patel@example.com', city: 'Toronto', country: 'Canada',
    jobPosition: 'Financial Educator', company: 'Common Cents',
    bio: 'Nina makes personal finance feel less intimidating with clear explanations and realistic everyday examples.',
  },
  {
    name: 'Ethan Brooks', email: 'ethan.brooks@example.com', city: 'Melbourne', country: 'Australia',
    jobPosition: 'Learning Designer', company: 'Good Questions',
    bio: 'Ethan explores how people learn best, from thoughtful online courses to the notes we keep for ourselves.',
  },
];

const posts = [
  {
    authorEmail: 'maya.chen@example.com',
    title: 'A Slower Plan for a Busy Week',
    subtitle: 'A simple weekly reset that leaves room for real life',
    category: 'Self Improvement', topic: 'Productivity', daysAgo: 12, featured: true,
    imageUrl: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=85',
    content: `For a long time, my weekly plan was a neat list of everything I hoped to finish. By Tuesday afternoon, it had become a record of everything I had failed to do. The problem was not that I needed a better planner. I was planning as if every week would unfold without interruptions.\n\nNow I start by writing down the three things that would make the week feel meaningful. I add those to the calendar first, along with the ordinary commitments that cannot move. Only then do I choose a few smaller tasks. The blank spaces stay blank on purpose.\n\nThe plan still changes. A meeting runs long, someone needs help, or I simply need an early night. Instead of treating that as a broken week, I move one task and begin again. A useful plan should help you return to your priorities, not make you feel guilty for being human.`,
  },
  {
    authorEmail: 'amara.okafor@example.com',
    title: 'The First Ten Customers Taught Me More Than a Business Plan',
    subtitle: 'What changed when I started listening before building',
    category: 'Business', topic: 'Entrepreneurship', daysAgo: 1,
    imageUrl: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85',
    content: `My first version of the business was built around a confident guess about what people needed. It looked polished in a presentation, but the first few conversations showed me how much I had missed. Customers were not asking for more features. They wanted a simpler way to get started.\n\nI began every early meeting with the same questions: What are you trying to do? What have you already tried? Where does it get frustrating? I tried not to pitch while they answered. The details people shared were much more useful than the compliments I had been hoping to hear.\n\nThose first ten customers did not give me a perfect roadmap. They gave me a better habit: talk to people before making another assumption. A small business can learn quickly when listening is part of the work, not a box to check after launch.`,
  },
  {
    authorEmail: 'leo.martinez@example.com',
    title: 'The Quiet Maintenance Behind Every Side Project',
    subtitle: 'Small, unglamorous habits that keep software useful',
    category: 'Technology', topic: 'Programming', daysAgo: 2,
    imageUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=85',
    content: `The launch is the part people see. They see a new page, a feature announcement, or a tidy screenshot. They rarely see the small maintenance that makes a project dependable: updating a package, answering a confused user, fixing a broken link, and writing down why a decision was made.\n\nI used to treat maintenance as a sign that I was not moving fast enough. Now I keep a short list of recurring checks and reserve a little time each week to work through it. That has made it easier to notice a problem while it is still small. It has also made returning to an old project far less intimidating.\n\nA side project does not need a complicated process. It needs a sustainable one. The best system is the one that helps you make the next improvement without first having to reconstruct everything you forgot.`,
  },
  {
    authorEmail: 'jordan.williams@example.com',
    title: 'Writing When You Only Have Twenty Minutes',
    subtitle: 'A small practice for finding your way back to the page',
    category: 'Writing', topic: 'Blogging', daysAgo: 3,
    imageUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1400&q=85',
    content: `A short writing session can feel too small to matter. You open a document, reread yesterday's draft, and the clock is already telling you to leave. I spent years waiting for a free afternoon that rarely arrived.\n\nWhat helped was giving each session a tiny destination. I might write one rough paragraph, collect three examples, or leave myself a note about the next sentence. I stop when the time is up, even if the work feels unfinished. The note means I do not have to solve the whole piece when I return.\n\nTwenty minutes will not always produce a finished essay. It can produce momentum, and momentum is easier to find when the next step is clear. A small appointment with your work is still an appointment.`,
  },
  {
    authorEmail: 'nina.patel@example.com',
    title: 'A Budget That Can Bend When Life Changes',
    subtitle: 'Make a money plan that adapts instead of asking for perfection',
    category: 'Finance', topic: 'Personal Finance', daysAgo: 4,
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1400&q=85',
    content: `A budget is often presented like a test: choose the right numbers, follow them exactly, and never be surprised. Real life does not work that way. Bills change, plans come up, and some months have expenses you could not have predicted.\n\nI prefer to start with the costs that keep life running, then set aside something for savings if I can. After that, I give myself a flexible amount for everything else. When a month goes off course, I look at what changed before I decide what to adjust. The goal is to understand the pattern, not punish myself for it.\n\nA useful budget is a conversation with your priorities. Review it when your circumstances change, keep the categories simple, and let a small amount of flexibility make the plan easier to keep.`,
  },
  {
    authorEmail: 'maya.chen@example.com',
    title: 'Designing Interfaces for Tired People',
    subtitle: 'Why clarity matters most when someone has the least attention to spare',
    category: 'Design', topic: 'UI/UX', daysAgo: 5,
    imageUrl: 'https://images.unsplash.com/photo-1545235617-9465d2a55698?auto=format&fit=crop&w=1400&q=85',
    content: `We often review an interface when we are rested, sitting at a large screen, and paying close attention. People use products in less ideal conditions. They may be between meetings, looking at a phone in bright sunlight, or trying to finish one small task before moving on.\n\nThat is why I pay attention to the moments where people have to stop and interpret. Is the next action obvious? Does the button say what will happen? Can someone recover if they make a mistake? A clear label or a calmer layout can save more effort than a clever interaction.\n\nDesigning for tired people is really a way of respecting everyone's attention. If a product feels straightforward on a difficult day, it is likely doing a good job on an ordinary one too.`,
  },
  {
    authorEmail: 'ethan.brooks@example.com',
    title: 'Better Notes Begin With Better Questions',
    subtitle: 'A practical way to make learning easier to return to',
    category: 'Education', topic: 'Online Learning', daysAgo: 7,
    imageUrl: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1400&q=85',
    content: `When I take notes, I used to try to capture everything. The result was a page full of sentences that looked complete but did not help me remember what mattered. I had saved the information without doing much thinking about it.\n\nNow I write a question at the top of the page before a lesson or meeting. As I listen, I look for the ideas that answer it. At the end, I write a short summary from memory and add one question I still have. That last step shows me what I understand and what I need to revisit.\n\nNotes are most useful when they help you think again later. A few clear ideas and honest questions are easier to use than a transcript you never want to read.`,
  },
  {
    authorEmail: 'amara.okafor@example.com',
    title: 'Small Experiments Make Better Teams',
    subtitle: 'Try one thoughtful change before introducing a new process',
    category: 'Business', topic: 'Small Business', daysAgo: 9,
    imageUrl: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=85',
    content: `When a team feels stuck, it is tempting to announce a complete new process. That can make people feel as if the old way was a failure, and it asks everyone to change before anyone knows whether the new idea will help.\n\nWe have had better luck with small experiments. We name one friction point, agree on a change to try for two weeks, and decide what would count as an improvement. At the end, we keep what worked and adjust what did not. Everyone gets a chance to explain how the change felt in practice.\n\nA small experiment makes learning part of the work. It gives a team permission to improve without pretending to have the whole answer in advance.`,
  },
  {
    authorEmail: 'leo.martinez@example.com',
    title: 'A First Dashboard Should Answer One Good Question',
    subtitle: 'Start with a decision, then choose the data that supports it',
    category: 'Technology', topic: 'Data Science', daysAgo: 11,
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=85',
    content: `A dashboard can quickly turn into a wall of charts. We add a metric because it is available, then add another because it looks useful. Before long, someone has to study the whole page just to find out what action to take.\n\nFor a first version, choose one decision the dashboard should support. If the question is whether a new feature is helping people finish a task, show the few measures that explain that journey. Give each number a clear label and a useful comparison. Leave the rest out until someone needs it.\n\nA good dashboard does not prove how much data you have. It helps a person see what is happening and decide what to do next. Start with that question, and the charts become much easier to choose.`,
  },
  {
    authorEmail: 'jordan.williams@example.com',
    title: 'Build a Portfolio That Tells a Story',
    subtitle: 'Show the thinking behind the work, not just the final screen',
    category: 'Design', topic: 'Web Design', daysAgo: 14,
    imageUrl: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=85',
    content: `A portfolio is more than a collection of finished projects. The strongest ones help a visitor understand how the work came to be: what the problem was, what constraints mattered, and how the choices changed the result.\n\nFor each project, I try to tell a short story. I describe the goal in plain language, show one or two important decisions, and explain what I learned. If a project changed direction, I say why. That context gives the work meaning without asking the reader to guess what happened behind the scenes.\n\nYou do not need dozens of projects to make a clear portfolio. A few thoughtful examples can show how you approach problems and what it is like to work with you.`,
  },
];

function getReadTime(content) {
  const wordCount = content.trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(wordCount / 200))} min read`;
}

async function seedCategoriesAndTopics() {
  const categoriesByName = new Map();
  const topicsByName = new Map();

  for (const categoryItem of categoryData) {
    const category = await prisma.category.upsert({
      where: { name: categoryItem.name },
      update: { slug: slugify(categoryItem.name, slugOptions) },
      create: {
        name: categoryItem.name,
        slug: slugify(categoryItem.name, slugOptions),
      },
    });
    categoriesByName.set(category.name, category);

    for (const topicName of categoryItem.topics) {
      const topic = await prisma.topic.upsert({
        where: { name: topicName },
        update: {
          slug: slugify(topicName, slugOptions),
          categoryId: category.id,
        },
        create: {
          name: topicName,
          slug: slugify(topicName, slugOptions),
          categoryId: category.id,
        },
      });
      topicsByName.set(topic.name, topic);
    }
  }

  return { categoriesByName, topicsByName };
}

async function seedAuthors() {
  const inaccessiblePasswordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 10);
  const authorsByEmail = new Map();

  for (const author of authors) {
    const savedAuthor = await prisma.user.upsert({
      where: { email: author.email },
      update: {
        name: author.name,
        city: author.city,
        country: author.country,
        jobPosition: author.jobPosition,
        company: author.company,
        bio: author.bio,
      },
      create: {
        ...author,
        password: inaccessiblePasswordHash,
      },
    });
    authorsByEmail.set(author.email, savedAuthor);
  }

  return authorsByEmail;
}

async function seedPosts(authorsByEmail, categoriesByName, topicsByName) {
  for (const [index, post] of posts.entries()) {
    const author = authorsByEmail.get(post.authorEmail);
    const category = categoriesByName.get(post.category);
    const topic = topicsByName.get(post.topic);
    const content = post.content.trim();
    const postData = {
      title: post.title,
      subtitle: post.subtitle,
      content,
      imageUrl: post.imageUrl,
      readTime: getReadTime(content),
      featured: Boolean(post.featured),
      authorId: author.id,
      categoryId: category.id,
      topicId: topic.id,
    };

    const existingPost = await prisma.post.findFirst({
      where: { title: post.title, authorId: author.id },
      select: { id: true },
    });

    if (existingPost) {
      await prisma.post.update({ where: { id: existingPost.id }, data: postData });
    } else {
      await prisma.post.create({
        data: {
          ...postData,
          createdAt: new Date(Date.now() - post.daysAgo * 24 * 60 * 60 * 1000 - index * 60 * 1000),
        },
      });
    }
  }
}

async function main() {
  try {
    const { categoriesByName, topicsByName } = await seedCategoriesAndTopics();
    const authorsByEmail = await seedAuthors();
    await seedPosts(authorsByEmail, categoriesByName, topicsByName);
    console.log(`Seeded ${authors.length} authors, ${posts.length} posts, and their categories/topics.`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('Database seeding failed:', error);
  process.exitCode = 1;
});
