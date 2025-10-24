# Notion-GitHub Documentation Sync

Establish bidirectional synchronization to support knowledge continuity between GitHub repository and Notion Knowledge Vault.

**Best for**: Organizations requiring single source of truth for documentation with automated Knowledge Vault updates.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     GitHub Repository                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  README.md  ─────┐                                             │
│  infra/README.md │                                             │
│  apps/*/README.md│                                             │
│                  │                                             │
│                  ▼                                             │
│         ┌────────────────┐                                     │
│         │ GitHub Actions │                                     │
│         │  Workflow      │                                     │
│         └────────┬───────┘                                     │
│                  │                                             │
└──────────────────┼─────────────────────────────────────────────┘
                   │
                   │ HTTP/REST
                   │
┌──────────────────▼─────────────────────────────────────────────┐
│              Notion MCP Server                                  │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Search existing Knowledge Vault entries                    │
│  2. Update existing pages OR create new pages                  │
│  3. Link to Example Builds (if applicable)                     │
│  4. Add metadata (Last Synced, Source Link, Commit Hash)       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                   │
                   │
┌──────────────────▼─────────────────────────────────────────────┐
│              Notion Workspace                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📚 Knowledge Vault                                            │
│     ├─ 📘 DSP Command Central - Project Overview              │
│     ├─ ☁️ Azure Infrastructure Guide                          │
│     ├─ 🔧 Backend API Documentation                           │
│     ├─ 🖥️ Web Dashboard Documentation                         │
│     └─ 📱 Mobile App Documentation                            │
│                                                                 │
│  🛠️ Example Builds (linked to technical docs)                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## Sync Triggers

### Automatic Triggers (GitHub Actions)

1. **Push to main branch** with documentation changes:
   ```yaml
   paths:
     - 'README.md'
     - 'docs/**'
     - 'infra/README.md'
     - 'apps/*/README.md'
   ```

2. **Manual workflow dispatch**:
   ```bash
   gh workflow run notion-sync.yml
   ```

### Manual Triggers (Local Development)

```bash
# Sync all documentation
npm run sync:notion

# Sync specific file
node scripts/sync-to-notion.js --file README.md

# Dry run (preview changes without updating)
node scripts/sync-to-notion.js --dry-run
```

---

## Configuration

### Sync Paths

Defined in [`.github/sync-config.json`](../.github/sync-config.json):

| Source File | Notion Title | Content Type | Tags |
|-------------|--------------|--------------|------|
| `README.md` | 📘 DSP Command Central - Project Overview | Project Documentation | Overview, Getting Started |
| `infra/README.md` | ☁️ Azure Infrastructure Guide | Infrastructure Documentation | Azure, Bicep, IaC |
| `apps/backend-api/README.md` | 🔧 Backend API Documentation | Technical Documentation | NestJS, PostgreSQL |
| `apps/web-dashboard/README.md` | 🖥️ Web Dashboard Documentation | Technical Documentation | Next.js, React |
| `apps/mobile-app/README.md` | 📱 Mobile App Documentation | Technical Documentation | React Native, Expo |

### Notion Databases

```json
{
  "knowledgeVault": {
    "id": "13b5e9de-2dd1-45ec-839a-4f3d50cd8d06",
    "purpose": "Central repository for all documentation"
  },
  "exampleBuilds": {
    "id": "a1cd1528-971d-4873-a176-5e93b93555f6",
    "purpose": "Link technical docs to build entries"
  }
}
```

---

## Sync Workflow

### Step 1: Change Detection

```javascript
// Git diff to identify changed files
const changedFiles = execSync('git diff --name-only HEAD~1 HEAD');

// Filter to documentation paths
const docsToSync = changedFiles.filter(file =>
  file.endsWith('.md') && SYNC_PATHS.includes(file)
);
```

### Step 2: Content Conversion

```javascript
// Convert GitHub-flavored Markdown to Notion format
function convertToNotion(markdown) {
  return markdown
    .replace(/```(\w+)?\n([\s\S]*?)```/g, notionCodeBlock)
    .replace(/^### (.+)$/gm, '### $1') // H3
    .replace(/^## (.+)$/gm, '## $1')   // H2
    .replace(/^# (.+)$/gm, '# $1');    // H1
}
```

### Step 3: Duplicate Prevention

```javascript
// Search Notion for existing page
const existingPage = await notionMcp.search({
  query: title,
  filter: { property: 'object', value: 'page' }
});

if (existingPage) {
  // Update existing page
  await notionMcp.updatePage({ pageId, content });
} else {
  // Create new page
  await notionMcp.createPages({ pages: [{ title, content }] });
}
```

### Step 4: Metadata Addition

```javascript
// Add sync metadata
const metadata = {
  'Last Synced': new Date().toISOString(),
  'GitHub Source': `https://github.com/${repo}/blob/main/${file}`,
  'Commit Hash': process.env.GITHUB_SHA?.substring(0, 7),
  'Content Type': syncConfig.contentType,
  'Tags': syncConfig.tags
};
```

---

## Conflict Resolution

### Strategy: GitHub Wins (Default)

- GitHub documentation is the **source of truth**
- Notion pages are **read-only** (updated by sync only)
- Manual Notion edits will be **overwritten** on next sync

### Alternative Strategy: Notion Wins

```json
// .github/sync-config.json
{
  "conflictResolution": {
    "strategy": "notion-wins",
    "backupBeforeOverwrite": true,
    "notifyOnConflict": true
  }
}
```

Enables **reverse sync** from Notion to GitHub:
1. Detect Notion page modifications
2. Pull changes to GitHub as PR
3. Manual review before merge

---

## Security & Permissions

### GitHub Secrets Required

```bash
# Notion integration token
NOTION_API_KEY=secret_XXXXXXXXXXXXXXXXXXXXXXXXXXXXXX

# Workspace ID (from CLAUDE.md)
NOTION_WORKSPACE_ID=81686779-099a-8195-b49e-00037e25c23e

# GitHub token (auto-provided by Actions)
GITHUB_TOKEN=${{ secrets.GITHUB_TOKEN }}
```

### Notion Permissions Required

- **Read access**: Search existing pages in Knowledge Vault
- **Write access**: Create and update pages
- **Database access**: Query Example Builds for linking

### GitHub Actions Permissions

```yaml
permissions:
  contents: read     # Read repository files
  pull-requests: write  # Create PRs (if reverse sync enabled)
```

---

## Monitoring & Troubleshooting

### View Sync History

```bash
# GitHub Actions workflow runs
gh run list --workflow=notion-sync.yml

# View specific run logs
gh run view <run-id> --log
```

### Common Issues

#### Issue: "NOTION_API_KEY not set"

**Solution**: Add secret to GitHub repository settings

```bash
gh secret set NOTION_API_KEY --body "secret_XXXXXX"
gh secret set NOTION_WORKSPACE_ID --body "81686779-099a-8195-b49e-00037e25c23e"
```

#### Issue: "Page not found in Notion"

**Solution**: Verify database ID and search permissions

```javascript
// Test Notion search
const results = await notionMcp.search({
  query: title,
  filter: { object: 'page' }
});

console.log('Search results:', results);
```

#### Issue: "Markdown formatting lost"

**Solution**: Verify Notion-flavored Markdown conversion

```javascript
// Test conversion
const markdown = fs.readFileSync('README.md', 'utf-8');
const notion = convertMarkdownToNotion(markdown);

// Preview in Notion sandbox page
await notionMcp.createPages({
  pages: [{ title: 'Test Preview', content: notion }]
});
```

---

## Advanced Configuration

### Custom Sync Rules

```json
// .github/sync-config.json
{
  "syncPaths": [
    {
      "source": "docs/architecture/*.md",
      "destination": "Knowledge Vault",
      "titlePattern": "🏗️ Architecture: {filename}",
      "contentType": "Architecture Documentation"
    }
  ]
}
```

### Conditional Sync

```yaml
# .github/workflows/notion-sync.yml
on:
  push:
    branches: [main, develop]
    paths:
      - '**.md'
      - '!node_modules/**'
      - '!.github/**'
```

### Incremental Sync (Performance Optimization)

```javascript
// Only sync files modified in last commit
const changedFiles = execSync(
  'git diff-tree --no-commit-id --name-only -r HEAD'
);

// Skip unchanged files
const filesToSync = SYNC_PATHS.filter(({ file }) =>
  changedFiles.includes(file)
);
```

---

## Testing

### Dry Run Mode

```bash
# Preview changes without updating Notion
node scripts/sync-to-notion.js --dry-run

# Output:
# 📖 Would update: 📘 DSP Command Central - Project Overview
# 📖 Would create: ☁️ Azure Infrastructure Guide
```

### Local Testing

```bash
# Set environment variables
export NOTION_API_KEY=secret_XXXXXX
export NOTION_WORKSPACE_ID=81686779-099a-8195-b49e-00037e25c23e
export GITHUB_REPOSITORY=brookside-bi/dsp-command-central

# Run sync script
node scripts/sync-to-notion.js
```

### Validation

```javascript
// Verify sync success
async function validateSync(title) {
  const page = await notionMcp.search({ query: title });

  if (!page) {
    throw new Error(`Page not found: ${title}`);
  }

  const content = await notionMcp.fetch({ id: page.id });
  const lastSynced = content.properties['Last Synced'];

  console.log(`✅ ${title} synced at ${lastSynced}`);
}
```

---

## Future Enhancements

### Phase 2: Reverse Sync (Notion → GitHub)

- [ ] Webhook listener for Notion page updates
- [ ] Automated PR creation with Notion changes
- [ ] Conflict detection and merge strategies
- [ ] Change tracking in Notion comments

### Phase 3: Rich Media Support

- [ ] Embed images from GitHub repository
- [ ] Convert Mermaid diagrams to Notion databases
- [ ] Sync code block syntax highlighting
- [ ] Video embed support

### Phase 4: Multi-Repository Sync

- [ ] Aggregate documentation from multiple repos
- [ ] Cross-repo linking and references
- [ ] Centralized documentation hub in Notion
- [ ] Repository-specific namespacing

---

## Best Practices

### ✅ Do This

- **Write documentation in GitHub first** (Markdown source of truth)
- **Use clear, descriptive file names** for easy Notion titling
- **Include front matter metadata** for enhanced Notion properties
- **Test sync with `--dry-run`** before pushing to main
- **Monitor GitHub Actions logs** for sync errors

### ❌ Avoid This

- **Editing Notion pages directly** (will be overwritten)
- **Using complex Markdown extensions** (may not convert properly)
- **Hardcoding absolute GitHub URLs** (use relative paths)
- **Syncing generated documentation** (e.g., API docs from code)
- **Committing sensitive data** to synced files

---

## Support & Maintenance

### Update Sync Configuration

```bash
# Edit sync paths
vim .github/sync-config.json

# Test configuration
node scripts/validate-sync-config.js

# Deploy changes
git commit -m "feat: Update Notion sync configuration"
git push origin main
```

### Pause Sync Temporarily

```yaml
# .github/workflows/notion-sync.yml
on:
  push:
    branches: [main]
  workflow_dispatch:

# Add condition to skip sync
jobs:
  sync-to-notion:
    if: github.event.head_commit.message != '[skip sync]'
```

### Emergency Rollback

```bash
# Restore previous Notion content from backup
az storage blob download \
  --account-name notionbackups \
  --container-name knowledge-vault \
  --name "backup-$(date +%Y%m%d).json" \
  --file notion-backup.json

# Restore to Notion via API
node scripts/restore-from-backup.js notion-backup.json
```

---

## References

- [Notion API Documentation](https://developers.notion.com/)
- [GitHub Actions Workflow Syntax](https://docs.github.com/en/actions/using-workflows/workflow-syntax-for-github-actions)
- [Brookside BI Innovation Nexus CLAUDE.md](../CLAUDE.md)
- [Knowledge Vault Database Schema](https://www.notion.so/...)

---

**Brookside BI Innovation Nexus** - Where documentation flows seamlessly from code to knowledge.
