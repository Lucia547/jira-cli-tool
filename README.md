# Jira CLI Tool

A simple command-line interface for interacting with Jira using Node.js.

## Features

- Create issues (Stories, Tasks, Bugs)
- List recent issues in a project
- View all available projects
- Easy configuration with API token authentication

## Installation

```bash
npm install
```

## Setup

1. Generate a Jira API token:
   - Go to https://id.atlassian.com/manage-profile/security/api-tokens
   - Click "Create API token"
   - Copy the generated token

2. Configure the CLI:
```bash
node jira-cli.js setup
```

You'll be prompted for:
- **Jira host**: Your Jira instance URL (e.g., `https://your-domain.atlassian.net`)
- **Email**: Your Jira account email
- **API Token**: The token you generated in step 1
- **Default project key** (optional): Your most-used project key

## Usage

### View available projects
```bash
node jira-cli.js projects
```

### Create a new issue
```bash
node jira-cli.js create
```

You'll be prompted for:
- Project key
- Issue type (Story/Task/Bug)
- Summary
- Description

### List recent issues
```bash
node jira-cli.js list [PROJECT_KEY]
```

### Show help
```bash
node jira-cli.js help
```

## Security Note

Your configuration (including API token) is stored locally in `.jira-config.json`. This file is excluded from version control via `.gitignore`. Never commit this file or share your API token.

## Requirements

- Node.js 14+
- A Jira Cloud account with API access

## License

ISC
