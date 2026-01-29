#!/usr/bin/env node
const { Version3Client } = require('jira.js');
const fs = require('fs');
const path = require('path');

// Configuration file path
const CONFIG_FILE = path.join(__dirname, '.jira-config.json');

// Load configuration
function loadConfig() {
  if (!fs.existsSync(CONFIG_FILE)) {
    console.error('Configuration not found. Please run: node jira-cli.js setup');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
}

// Save configuration
function saveConfig(config) {
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
  console.log('Configuration saved successfully!');
}

// Initialize Jira client
function getJiraClient() {
  const config = loadConfig();
  return new Version3Client({
    host: config.host,
    authentication: {
      basic: {
        email: config.email,
        apiToken: config.apiToken,
      },
    },
  });
}

// Commands
const commands = {
  async setup() {
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const question = (q) => new Promise((resolve) => readline.question(q, resolve));

    console.log('=== Jira CLI Setup ===\n');
    const host = await question('Jira host (e.g., https://your-domain.atlassian.net): ');
    const email = await question('Your email: ');
    const apiToken = await question('API Token: ');
    const defaultProject = await question('Default project key (optional): ');

    readline.close();

    saveConfig({ host, email, apiToken, defaultProject });
  },

  async create() {
    const jira = getJiraClient();
    const config = loadConfig();
    
    const readline = require('readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const question = (q) => new Promise((resolve) => readline.question(q, resolve));

    console.log('=== Create Issue ===\n');
    const projectKey = await question(`Project key [${config.defaultProject || ''}]: `) || config.defaultProject;
    const issueType = await question('Issue type (Story/Task/Bug) [Story]: ') || 'Story';
    const summary = await question('Summary: ');
    const description = await question('Description: ');

    readline.close();

    try {
      const issue = await jira.issues.createIssue({
        fields: {
          project: { key: projectKey },
          summary: summary,
          description: {
            type: 'doc',
            version: 1,
            content: [
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: description,
                  },
                ],
              },
            ],
          },
          issuetype: { name: issueType },
        },
      });

      console.log(`\n✓ Issue created: ${issue.key}`);
      console.log(`  URL: ${config.host}/browse/${issue.key}`);
    } catch (error) {
      console.error('Error creating issue:', error.message);
    }
  },

  async list() {
    const jira = getJiraClient();
    const config = loadConfig();
    
    const projectKey = process.argv[3] || config.defaultProject;
    if (!projectKey) {
      console.error('Please provide a project key or set a default project');
      return;
    }

    try {
      const result = await jira.issueSearch.searchForIssuesUsingJql({
        jql: `project = ${projectKey} ORDER BY created DESC`,
        maxResults: 10,
      });

      console.log(`\n=== Recent issues in ${projectKey} ===\n`);
      result.issues.forEach((issue) => {
        console.log(`[${issue.key}] ${issue.fields.summary}`);
        console.log(`  Type: ${issue.fields.issuetype.name} | Status: ${issue.fields.status.name}`);
        console.log(`  URL: ${config.host}/browse/${issue.key}\n`);
      });
    } catch (error) {
      console.error('Error listing issues:', error.message);
    }
  },

  async projects() {
    const jira = getJiraClient();

    try {
      const projects = await jira.projects.searchProjects();
      console.log('\n=== Available Projects ===\n');
      projects.values.forEach((project) => {
        console.log(`[${project.key}] ${project.name}`);
      });
    } catch (error) {
      console.error('Error fetching projects:', error.message);
    }
  },

  help() {
    console.log(`
=== Jira CLI Usage ===

Commands:
  setup         - Configure Jira connection
  create        - Create a new issue (interactive)
  list [project] - List recent issues in a project
  projects      - List all available projects
  help          - Show this help message

Examples:
  node jira-cli.js setup
  node jira-cli.js create
  node jira-cli.js list PROJ
  node jira-cli.js projects
`);
  },
};

// Main
const command = process.argv[2] || 'help';
const handler = commands[command] || commands.help;
handler().catch((error) => {
  console.error('Error:', error.message);
  process.exit(1);
});
