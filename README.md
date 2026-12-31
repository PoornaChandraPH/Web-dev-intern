# Student Career Roadmap & Placement Readiness Tracking System

A browser-based dashboard that helps students organise career preparation into goals, roadmaps, tasks and readiness indicators. Built as an individual project during my web development internship at AENEXZ TECH PRIVATE LIMITED (June to July 2026).

**Live demo:** https://poornachandraph.github.io/Web-dev-intern/

## Features

- Career goals, roadmap builder and task planner
- Task search and filtering by category, status and priority
- Weighted readiness score across aptitude, technical, projects, communication, resume and interviews
- Progress analytics, activity streaks and achievements
- Rule-based recommendations
- Data saved in the browser, with JSON export and reset

## Built with

HTML5, CSS3, JavaScript and localStorage. There are no dependencies and no build step.

## Run it

Open the live demo, or download the files and open `index.html` in a browser.

## Tests

With Node.js 18 or later installed:

```
node --test
```

The tests cover the daily streak around midnight in different time zones. An earlier version used UTC dates, so activity at 1 am in India was counted under the previous day.

## Development note

I used AI-assisted tools where helpful and directed the structure, features and interface design. The streak date fix and its tests were made with Claude Code.
