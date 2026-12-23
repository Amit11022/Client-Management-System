import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Activity from '../models/Activity.js';

dotenv.config();

const daysFromNow = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
};

const monthsAgo = (months, day = 12) => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  d.setDate(day);
  return d;
};

async function seed() {
  await connectDB();

  console.log('[Seed] Clearing existing collections...');
  await Promise.all([
    User.deleteMany({}),
    Project.deleteMany({}),
    Activity.deleteMany({}),
  ]);

  console.log('[Seed] Creating admin and client accounts...');
  const admin = await User.create({
    name: 'Elena Vance',
    email: 'admin@clientpulse.com',
    password: 'Password123!',
    role: 'admin',
    company: 'ClientPulse Agency',
    jobTitle: 'Operations Director',
    phone: '+1 (555) 234-8901',
    industry: 'Digital Consulting',
    lastLoginAt: daysFromNow(-1),
  });

  const clientData = [
    {
      name: 'Maya Patel',
      email: 'maya@novaretail.io',
      password: 'Password123!',
      role: 'client',
      company: 'Nova Retail',
      jobTitle: 'Head of Digital',
      phone: '+1 (555) 412-7780',
      industry: 'E-Commerce',
      lastLoginAt: daysFromNow(-2),
    },
    {
      name: 'Daniel Brooks',
      email: 'daniel@finedge.co',
      password: 'Password123!',
      role: 'client',
      company: 'FinEdge Labs',
      jobTitle: 'VP of Product',
      phone: '+1 (555) 890-3341',
      industry: 'FinTech',
      lastLoginAt: daysFromNow(-3),
    },
    {
      name: 'Sophia Lindqvist',
      email: 'sophia@nordichealth.org',
      password: 'Password123!',
      role: 'client',
      company: 'Nordic Health',
      jobTitle: 'Director of Operations',
      phone: '+1 (555) 603-9912',
      industry: 'Healthcare',
      lastLoginAt: daysFromNow(-6),
    },
    {
      name: 'Arjun Nair',
      email: 'arjun@orbitlogistics.com',
      password: 'Password123!',
      role: 'client',
      company: 'Orbit Logistics',
      jobTitle: 'CTO',
      phone: '+1 (555) 745-2218',
      industry: 'Supply Chain',
      lastLoginAt: daysFromNow(-10),
    },
  ];

  const clients = [];
  for (const data of clientData) {
    clients.push(await User.create(data));
  }

  const [maya, daniel, sophia, arjun] = clients;

  console.log('[Seed] Creating sample projects...');
  const projects = await Project.create([
    {
      title: 'Omnichannel Storefront Redesign',
      description:
        'Full UX overhaul and React storefront migration for Nova Retail with unified cart sync, personalized recommendations, and sub-second checkout.',
      category: 'Web Development',
      client: maya._id,
      createdBy: admin._id,
      status: 'In Progress',
      priority: 'High',
      progress: 67,
      budget: 48000,
      startDate: monthsAgo(2, 5),
      dueDate: daysFromNow(18),
      tags: ['React', 'UX', 'E-Commerce'],
      milestones: [
        { title: 'Wireframes & design system approval', dueDate: daysFromNow(-30), completed: true, completedAt: daysFromNow(-32) },
        { title: 'Product catalog & search API integration', dueDate: daysFromNow(-10), completed: true, completedAt: daysFromNow(-11) },
        { title: 'Checkout flow & payment gateway QA', dueDate: daysFromNow(10), completed: false },
      ],
      comments: [
        { author: admin._id, message: 'Catalog API integration is complete and deployed to staging for review.' },
        { author: maya._id, message: 'Looks super crisp on mobile! Testing coupon edge cases with our team tomorrow.' },
      ],
    },
    {
      title: 'Inventory Forecasting Dashboard',
      description:
        'Internal analytics dashboard predicting seasonal SKU stockouts and supplier lead times across 14 regional warehouses.',
      category: 'Data Analytics',
      client: maya._id,
      createdBy: admin._id,
      status: 'In Review',
      priority: 'Medium',
      progress: 100,
      budget: 32500,
      startDate: monthsAgo(3, 14),
      dueDate: daysFromNow(5),
      tags: ['Analytics', 'BI'],
      milestones: [
        { title: 'Warehouse data pipeline setup', dueDate: daysFromNow(-40), completed: true, completedAt: daysFromNow(-42) },
        { title: 'Forecasting chart components', dueDate: daysFromNow(-15), completed: true, completedAt: daysFromNow(-16) },
        { title: 'Stakeholder UAT sign-off', dueDate: daysFromNow(2), completed: true, completedAt: daysFromNow(-1) },
      ],
      comments: [
        { author: admin._id, message: 'Final build is ready for executive review before production release.' },
      ],
    },
    {
      title: 'Treasury Reporting Portal',
      description:
        'Secure client-facing financial reporting suite with automated PDF exports, audit trails, and role-based approval workflows.',
      category: 'Enterprise Software',
      client: daniel._id,
      createdBy: admin._id,
      status: 'In Progress',
      priority: 'Urgent',
      progress: 50,
      budget: 72000,
      startDate: monthsAgo(1, 18),
      dueDate: daysFromNow(12),
      tags: ['FinTech', 'Security', 'API'],
      milestones: [
        { title: 'RBAC & SSO architecture sign-off', dueDate: daysFromNow(-22), completed: true, completedAt: daysFromNow(-24) },
        { title: 'Core ledger sync service', dueDate: daysFromNow(-5), completed: true, completedAt: daysFromNow(-6) },
        { title: 'Automated export engine', dueDate: daysFromNow(6), completed: false },
        { title: 'Penetration testing & compliance audit', dueDate: daysFromNow(11), completed: false },
      ],
      comments: [
        { author: daniel._id, message: 'Please prioritize the quarterly CSV export format for our audit team.' },
      ],
    },
    {
      title: 'Mobile Onboarding Flow Refresh',
      description:
        'Streamlining KYC identity verification steps to reduce new customer drop-off during mobile registration.',
      category: 'Mobile App',
      client: daniel._id,
      createdBy: admin._id,
      status: 'Completed',
      priority: 'High',
      progress: 100,
      budget: 28000,
      startDate: monthsAgo(4, 3),
      dueDate: daysFromNow(-20),
      completedAt: daysFromNow(-22),
      tags: ['Mobile', 'KYC'],
      milestones: [
        { title: 'Funnel drop-off audit', dueDate: daysFromNow(-65), completed: true, completedAt: daysFromNow(-66) },
        { title: 'New onboarding UI implementation', dueDate: daysFromNow(-30), completed: true, completedAt: daysFromNow(-32) },
      ],
      comments: [
        { author: daniel._id, message: 'Completion rates jumped 24% in the first week live. Fantastic work!' },
      ],
    },
    {
      title: 'Patient Appointment Portal',
      description:
        'Self-service booking and telehealth intake portal with SMS reminders and clinic calendar synchronization.',
      category: 'Web Development',
      client: sophia._id,
      createdBy: admin._id,
      status: 'Pending',
      priority: 'Medium',
      progress: 15,
      budget: 54000,
      startDate: monthsAgo(0, 8),
      dueDate: daysFromNow(45),
      tags: ['Healthcare', 'Booking'],
      milestones: [
        { title: 'Discovery workshops with clinic leads', dueDate: daysFromNow(7), completed: false },
        { title: 'Information architecture & prototype', dueDate: daysFromNow(21), completed: false },
      ],
      comments: [],
    },
    {
      title: 'HIPAA Audit Readiness Pack',
      description:
        'Documentation, encryption checks, and access logging verification for annual healthcare compliance review.',
      category: 'Cloud & Security',
      client: sophia._id,
      createdBy: admin._id,
      status: 'Completed',
      priority: 'High',
      progress: 100,
      budget: 19500,
      startDate: monthsAgo(5, 10),
      dueDate: daysFromNow(-45),
      completedAt: daysFromNow(-48),
      tags: ['Compliance', 'Security'],
      milestones: [
        { title: 'Security baseline checklist', dueDate: daysFromNow(-70), completed: true, completedAt: daysFromNow(-72) },
        { title: 'Remediation report & sign-off', dueDate: daysFromNow(-48), completed: true, completedAt: daysFromNow(-48) },
      ],
      comments: [],
    },
    {
      title: 'Fleet Tracking Control Tower',
      description:
        'Real-time shipment visibility dashboard with route delay alerts, carrier KPIs, and exception ticketing.',
      category: 'Enterprise Software',
      client: arjun._id,
      createdBy: admin._id,
      status: 'On Hold',
      priority: 'Low',
      progress: 30,
      budget: 61000,
      startDate: monthsAgo(2, 22),
      dueDate: daysFromNow(-3),
      tags: ['Logistics', 'Maps'],
      milestones: [
        { title: 'Carrier webhook schema alignment', dueDate: daysFromNow(-20), completed: true, completedAt: daysFromNow(-21) },
        { title: 'Live map clustering prototype', dueDate: daysFromNow(14), completed: false },
      ],
      comments: [
        { author: arjun._id, message: 'Temporarily paused pending Q1 carrier API credentials renewal.' },
      ],
    },
  ]);

  console.log('[Seed] Creating activity feed...');
  await Activity.insertMany([
    {
      actor: maya._id,
      client: maya._id,
      type: 'client_registered',
      summary: 'Maya Patel (Nova Retail) registered as a new client',
      createdAt: monthsAgo(3, 10),
    },
    {
      actor: daniel._id,
      client: daniel._id,
      type: 'client_registered',
      summary: 'Daniel Brooks (FinEdge Labs) registered as a new client',
      createdAt: monthsAgo(4, 1),
    },
    {
      actor: admin._id,
      client: maya._id,
      project: projects[0]._id,
      type: 'milestone_toggled',
      summary: 'Completed milestone "Product catalog & search API integration" on "Omnichannel Storefront Redesign"',
      createdAt: daysFromNow(-2),
    },
    {
      actor: admin._id,
      client: maya._id,
      project: projects[1]._id,
      type: 'status_changed',
      summary: 'Moved "Inventory Forecasting Dashboard" from In Progress to In Review (100%)',
      createdAt: daysFromNow(-1),
    },
    {
      actor: daniel._id,
      client: daniel._id,
      project: projects[2]._id,
      type: 'comment_added',
      summary: 'Daniel Brooks posted an update on "Treasury Reporting Portal"',
      createdAt: daysFromNow(-1),
    },
    {
      actor: admin._id,
      client: sophia._id,
      project: projects[4]._id,
      type: 'project_created',
      summary: 'Created project "Patient Appointment Portal" for Nordic Health',
      createdAt: daysFromNow(-3),
    },
  ]);

  console.log('\n[Seed] Complete! Demo accounts:');
  console.log('  Admin  -> admin@clientpulse.com / Password123!');
  console.log('  Client -> maya@novaretail.io / Password123!');
  console.log('  Client -> daniel@finedge.co / Password123!');
  console.log('  Client -> sophia@nordichealth.org / Password123!');
  console.log('  Client -> arjun@orbitlogistics.com / Password123!\n');

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error('[Seed] Failed:', error);
  process.exit(1);
});
