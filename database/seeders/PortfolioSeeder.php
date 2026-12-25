<?php

namespace Database\Seeders;

use App\Models\Education;
use App\Models\Experience;
use App\Models\Profile;
use App\Models\Project;
use App\Models\Skill;
use Illuminate\Database\Seeder;

class PortfolioSeeder extends Seeder
{
    public function run(): void
    {
        Profile::query()->delete();
        Profile::create([
            'name' => 'Md. Abdul Aziz Samrat',
            'title' => 'Software Engineer · Laravel Backend & Vue/React Frontend',
            'bio' => 'Software engineer focused on Laravel backends, with Vue/Nuxt and React on the front end. '
                .'I have worked on travel, parcel delivery, e-commerce, ERP, HRM and CRM systems, including RESTful APIs, '
                .'real-time features, and payment and SMS gateway integrations. '
                .'I also build open-source tools for Laravel and Vue developers.',
            'email' => 'mdabdulazizsamrat@gmail.com',
            'location' => 'Dhaka, Bangladesh',
            'social_links' => [
                'github' => 'https://github.com/xSAMRATx',
                'linkedin' => 'https://www.linkedin.com/in/aziz-samrat',
                'twitter' => null,
                'website' => null,
            ],
            'cv_path' => null, // upload the CV PDF from Admin → Profile
        ]);

        Skill::query()->delete();
        $skills = [
            'languages' => ['HTML5', 'CSS3', 'JavaScript (ES6+)', 'TypeScript', 'PHP', 'SQL'],
            'frameworks' => ['Laravel', 'React.js', 'Vue.js / Nuxt', 'Tailwind CSS', 'Bootstrap', 'Inertia.js', 'Pinia'],
            'backend' => ['REST APIs', 'Eloquent / Query Builder', 'MySQL', 'Queues, Jobs & Notifications', 'Sanctum / API Auth'],
            'tools' => ['Git / GitHub', 'Composer', 'Nginx', 'Postman', 'Linux server management', 'cPanel', 'Vite', 'PHPUnit / Pest', 'Playwright'],
        ];
        foreach ($skills as $category => $names) {
            foreach ($names as $name) {
                Skill::create(['name' => $name, 'category' => $category, 'level' => null]);
            }
        }

        Project::query()->delete();
        $projects = [
            [
                'title' => 'SamMart — E-commerce Platform',
                'description' => 'Personal e-commerce project: product search and filters, cart and coupons, cash on delivery and Stripe payment with verified webhooks, invoice PDF, order emails, and an admin dashboard with analytics. Covered by automated tests.',
                'tech_stack' => ['Laravel 13', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Stripe'],
                'repo' => 'sammart',
                'featured' => true,
            ],
            [
                'title' => 'TeamDesk — Multi-Tenant HR SaaS',
                'description' => 'Personal multi-tenant HR SaaS project: isolated company workspaces, member invites and roles, departments, attendance, leave approval with balance, announcements, Free/Pro plan limits and demo Stripe billing with verified webhooks. Covered by automated tests.',
                'tech_stack' => ['Laravel 13', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Stripe'],
                'repo' => 'teamdesk',
                'featured' => true,
            ],
            [
                'title' => 'SupportDesk — Real-Time Chat / Support',
                'description' => 'Personal real-time support project: customers open tickets and chat live with agents, with typing indicators, read receipts, presence, internal notes, canned replies, SLA flags and admin stats. Real-time over Laravel Reverb with a polling fallback. Covered by automated tests.',
                'tech_stack' => ['Laravel 13', 'React 19', 'TypeScript', 'Tailwind CSS 4', 'Laravel Reverb'],
                'repo' => 'chat-support',
                'featured' => true,
            ],
            [
                'title' => 'NotifyHub — Go Notification Microservice',
                'description' => 'Personal Go microservice: one REST API to send webhook, email and SMS notifications, with a worker queue, retries with backoff, dead-letter handling, idempotency, API-key and JWT auth, rate limiting and signed webhooks. SMS is a log/demo channel. Covered by automated tests.',
                'tech_stack' => ['Go', 'REST API', 'Redis', 'PostgreSQL', 'Prometheus'],
                'repo' => 'notifyhub',
                'featured' => true,
            ],
            [
                'title' => 'DocMind — AI Document Tool',
                'description' => 'Personal AI document project: upload PDF, DOCX or TXT to extract and chunk text, search it, get an extractive summary and ask keyword questions with chunk citations. Runs with a local extractive engine by default, so no paid AI key is needed; an optional OpenAI-compatible provider falls back to local on failure. Covered by automated tests.',
                'tech_stack' => ['Laravel 13', 'React 19', 'TypeScript', 'Tailwind CSS 4'],
                'repo' => 'ai-document-tool',
                'featured' => true,
            ],
            [
                'title' => 'Laravel + Vue Lab',
                'description' => 'A complete 100-level learning path for Vue 3 inside Laravel: live demos, file-by-file flow explanations, popular packages, uploads, relationships, queues, real-time features and testing.',
                'tech_stack' => ['Laravel 12', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'Vite'],
                'repo' => 'laravel-vue-lab',
                'featured' => true,
            ],
            [
                'title' => 'Flow Tracer — Laravel Element Flow',
                'description' => 'Open-source Laravel developer tool, live on Packagist: Alt+click any element to trace its full flow through CSS, JavaScript, routes, middleware, controllers, queries and responses, with file:line editor links. Install: composer require --dev xsamratx/laravel-element-flow',
                'tech_stack' => ['PHP', 'Laravel', 'JavaScript', 'Vite'],
                'repo' => 'laravel-element-flow',
                'live' => 'https://packagist.org/packages/xsamratx/laravel-element-flow',
                'featured' => true,
            ],
            [
                'title' => 'Bio Vault',
                'description' => 'Private personal vault with CV and marriage bio-data builders, multiple templates, PDF and DOCX export, documents, bills, expenses, notes and backup/restore.',
                'tech_stack' => ['Laravel', 'React', 'TypeScript', 'Tailwind CSS'],
                'repo' => null,
                'featured' => true,
            ],
            [
                'title' => 'DevVault',
                'description' => 'Local-first developer learning lab and component library with live previews, visual customizers, generated code, snippets, collections and offline storage.',
                'tech_stack' => ['React', 'TypeScript', 'Tailwind CSS', 'Dexie / IndexedDB'],
                'repo' => null,
                'featured' => true,
            ],
            [
                'title' => 'Portfolio Website',
                'description' => 'This site: a Laravel project with a React and TypeScript front end, an admin panel, dark and light themes, and a static GitHub Pages build.',
                'tech_stack' => ['Laravel', 'React', 'TypeScript', 'Tailwind CSS'],
                'repo' => 'portfolio',
                'live' => 'https://xsamratx.github.io/',
                'featured' => false,
            ],
            [
                'title' => 'Role-Based Authentication',
                'description' => 'Laravel custom role-based auth system with manual login, permissions, and middleware (no external packages).',
                'tech_stack' => ['PHP', 'Laravel'],
                'repo' => 'role-based-authentication',
                'featured' => false,
            ],
            [
                'title' => 'Laravel React Inertia CRUD',
                'description' => 'A CRUD application built with Laravel, React and Inertia.',
                'tech_stack' => ['Laravel', 'React', 'Inertia', 'TypeScript'],
                'repo' => 'LARAVEL_REACT_INERTIA_CRUD',
                'featured' => false,
            ],
            [
                'title' => 'Front-end design collection',
                'description' => '16 HTML, CSS and JavaScript builds, live on GitHub Pages: Amazon, YouTube and Google clones, parallax site, restaurant, university, music and landing pages.',
                'tech_stack' => ['HTML', 'CSS', 'JavaScript'],
                'repo' => 'PROJECT',
                'live' => 'https://xsamratx.github.io/PROJECT/',
                'featured' => false,
            ],
            [
                'title' => 'ERP Sales Module',
                'description' => 'Personal project: full sales module for an ERP system (Laravel 13, Blade, Tailwind CSS 4): customers and products, stock-safe multi-product sales with server-side totals, printable invoices, dashboard, and reports with CSV export. Tested.',
                'tech_stack' => ['Laravel 13', 'Blade', 'Tailwind CSS 4'],
                'repo' => 'erp_sales_module',
                'featured' => false,
            ],
        ];

        foreach ($projects as $i => $p) {
            Project::create([
                'title' => $p['title'],
                'description' => $p['description'],
                'tech_stack' => $p['tech_stack'],
                'image' => null,
                'github_url' => $p['repo'] ? 'https://github.com/xSAMRATx/'.$p['repo'] : null,
                'live_url' => $p['live'] ?? null,
                'featured' => $p['featured'],
                'order' => $i + 1,
            ]);
        }

        Experience::query()->delete();
        $experiences = [
            [
                'company' => 'CSN Bangladesh Ltd',
                'role' => 'Software Engineer',
                'start_date' => '2026-06-10',
                'end_date' => null,
                'description' => "Working on CSN Travel with a Laravel API and a Vue/Nuxt front end.\n"
                    ."Building parcel-delivery backend APIs with rider matching, real-time socket events and notifications.\n"
                    ."Built wholesaler promotional-deal syncing.\n"
                    .'Built scheduled Facebook Page auto-posting through the Meta Graph API.',
            ],
            [
                'company' => '6amTech',
                'role' => 'Software Engineer (PHP & Laravel Developer)',
                'start_date' => '2025-07-01',
                'end_date' => '2026-04-30',
                'description' => "Developed and maintained e-commerce products and client customisations.\n"
                    ."Built and maintained REST APIs for Flutter apps, tested with Postman.\n"
                    ."Integrated payment and SMS gateways.\n"
                    .'Managed server environments for deployed projects.',
            ],
            [
                'company' => 'CodeCloud Technology',
                'role' => 'PHP & Laravel Developer',
                'start_date' => '2024-05-01',
                'end_date' => '2025-04-30',
                'description' => "Built ERP, CRM and HRM modules.\n"
                    ."Developed payroll, attendance, leave and employee management features.\n"
                    .'Worked with international clients via Fiverr and Upwork.',
            ],
            [
                'company' => 'CodeCloud Technology',
                'role' => 'Junior Laravel Developer (Internship)',
                'start_date' => '2024-02-01',
                'end_date' => '2024-05-31',
                'description' => 'Assisted on HRM and e-commerce platforms: database design, authentication and feature implementation.',
            ],
        ];
        foreach ($experiences as $e) {
            Experience::create($e);
        }

        Education::query()->delete();
        $educations = [
            ['degree', 'M.Sc. in Computer Science', 'Jahangirnagar University', '2023', 'CGPA 3.90', null],
            ['degree', 'B.Sc. in Computer Science & Engineering', 'Dhaka City College (National University)', '2021', 'CGPA 3.27', null],
            ['training', 'Web Development – PHP with Laravel', 'PONDIT (BASIS & SEIP)', 'Jun – Sep 2023', 'Awarded Top Trainee', null],
        ];
        foreach ($educations as $i => [$type, $title, $institution, $period, $result, $description]) {
            Education::create(compact('type', 'title', 'institution', 'period', 'result', 'description') + ['order' => $i + 1]);
        }
    }
}
