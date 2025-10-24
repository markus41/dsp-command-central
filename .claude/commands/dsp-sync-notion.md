# /dsp:sync-notion

Establish bidirectional synchronization between Notion DSP Command Center and GitHub documentation, maintaining consistency across both platforms through intelligent change detection and conflict resolution.

---

## Purpose

Automate documentation synchronization to ensure Notion and GitHub remain aligned without manual intervention, preserving the single source of truth while supporting team workflows in both platforms.

**Best for**: Post-development documentation updates, weekly sync routines, and ensuring stakeholder visibility in Notion matches technical documentation in GitHub.

---

## Usage

```bash
/dsp:sync-notion [direction] [--force] [--dry-run]
```

### Parameters

- `direction`: Optional sync direction
  - `github-to-notion`: GitHub → Notion (default)
  - `notion-to-github`: Notion → GitHub
  - `bidirectional`: Intelligent merge (conflict detection)

### Options

- `--force`: Overwrite conflicts without prompting
- `--dry-run`: Show what would be synced without making changes

---

## Sync Mapping

### GitHub → Notion (Default Direction)

| GitHub File | Notion Page | Parent Page |
|-------------|-------------|-------------|
| `README.md` | DSP Command Center (main) | None (root) |
| `docs/ARCHITECTURE.md` | Technical Architecture | DSP Command Center |
| `docs/API.md` | API Documentation | DSP Command Center |
| `docs/DEMO_MODE.md` | Demo Strategy | DSP Command Center |
| `docs/features/*.md` | Features database entries | DSP Command Center |
| `docs/integrations/*.md` | Integration Registry | DSP Command Center |
| `docs/workflows/vto-workflow.md` | VTO Workflow | Workflows (sub-page) |
| `docs/workflows/rescue-operations.md` | Rescue Operations | Workflows (sub-page) |
| `docs/data/sacramento-geographic-data.md` | Sacramento Data | Data Reference |

### Notion → GitHub (Reverse Sync)

**When to Use**: User updates planning docs in Notion, agents need to reflect changes in GitHub for developer reference.

**Conflict Resolution**: If both GitHub and Notion were modified since last sync:
1. Show diff to user
2. Prompt for resolution strategy:
   - Keep GitHub version
   - Keep Notion version
   - Manual merge (open editor)

---

## Execution Flow

### Phase 1: Change Detection (1-2 minutes)

1. **Query Last Sync Timestamp**
   - Read `.claude/data/last-sync.json`
   - Retrieve GitHub commit SHA from last sync
   - Retrieve Notion page "Last Edited" timestamps

2. **Detect GitHub Changes**
   - Run `git diff <last-sync-sha> HEAD -- docs/`
   - Identify modified files
   - Parse frontmatter for Notion page IDs

3. **Detect Notion Changes**
   - Query Notion pages under DSP Command Center
   - Filter pages modified after last sync timestamp
   - Identify corresponding GitHub files

4. **Conflict Analysis**
   - Find files/pages modified in both platforms
   - Generate conflict report with change summaries
   - Prompt user if conflicts detected (unless `--force`)

### Phase 2: GitHub → Notion Sync (3-5 minutes)

5. **Convert Markdown to Notion Format**
   - Invoke `@markdown-expert` to transform:
     - GitHub-flavored Markdown → Notion-flavored Markdown
     - Code blocks with syntax highlighting
     - Mermaid diagrams → Notion diagram blocks
     - Internal links → Notion page mentions

6. **Update Notion Pages**
   - For each changed GitHub file:
     ```typescript
     const existing = await mcp__notion__notion-search({
       query: githubFile,
       page_url: "https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8"
     });

     const notionContent = convertToNotionMarkdown(fileContent);

     if (existing) {
       await mcp__notion__notion-update-page({
         page_id: existing.id,
         data: {
           command: "replace_content",
           new_str: notionContent
         }
       });
     } else {
       await mcp__notion__notion-create-pages({
         parent: { page_id: "DSP-Command-Center-ID" },
         pages: [{
           properties: { title: extractTitle(fileContent) },
           content: notionContent
         }]
       });
     }
     ```

7. **Maintain Page Hierarchy**
   - Ensure sub-pages nested correctly:
     - `docs/features/vto.md` → "VTO Feature" under "Features"
     - `docs/workflows/rescue.md` → "Rescue Operations" under "Workflows"
   - Preserve relations to Ideas Registry and Research Hub

### Phase 3: Notion → GitHub Sync (3-5 minutes)

8. **Convert Notion to Markdown**
   - Fetch Notion pages via MCP
   - Transform Notion-flavored Markdown → GitHub-flavored Markdown
   - Preserve frontmatter with Notion metadata:
     ```yaml
     ---
     notion_page_id: a1b2c3d4-e5f6-7890-abcd-ef1234567890
     last_synced: 2025-10-24T10:30:00Z
     synced_by: @notion-mcp-specialist
     ---
     ```

9. **Write to GitHub Files**
   - Update corresponding files in `docs/` directory
   - Preserve file structure and naming conventions
   - Maintain consistent formatting (Prettier)

10. **Git Commit and Push**
    - Stage changes: `git add docs/`
    - Commit with Brookside BI brand voice:
      ```bash
      git commit -m "docs: Sync Notion updates to GitHub documentation 🤖

      Establish documentation consistency between Notion DSP Command Center
      and GitHub technical reference.

      Changes:
      - Updated API.md with new endpoints
      - Refined VTO workflow documentation
      - Added Sacramento geographic data reference

      🤖 Generated with Claude Code
      Co-Authored-By: Claude <noreply@anthropic.com>"
      ```
    - Push to GitHub: `git push origin main`

### Phase 4: Sync Verification (1 minute)

11. **Verify Sync Integrity**
    - Re-fetch Notion pages and GitHub files
    - Compare content hashes
    - Confirm all changes propagated

12. **Update Sync Metadata**
    - Write `.claude/data/last-sync.json`:
      ```json
      {
        "timestamp": "2025-10-24T10:35:00Z",
        "direction": "bidirectional",
        "github_commit_sha": "a1b2c3d4",
        "notion_pages_synced": 12,
        "github_files_synced": 12,
        "conflicts_resolved": 0,
        "synced_by": "@notion-mcp-specialist"
      }
      ```

13. **Log Activity**
    - Update Agent Activity Hub: https://www.notion.so/72b879f213bd4edb9c59b43089dbef21
    - Record sync completion with file count
    - Document any errors or conflicts

---

## Conflict Resolution Strategies

### Strategy 1: GitHub Wins (Default for Technical Docs)
Use when:
- Technical specifications changed by developers
- Code examples updated
- API reference documentation modified

### Strategy 2: Notion Wins (Default for Planning Docs)
Use when:
- Business requirements updated by stakeholders
- Project roadmaps revised
- Feature priorities changed

### Strategy 3: Manual Merge (Complex Conflicts)
Use when:
- Both platforms have substantial changes
- Conflicting information (e.g., different API specs)
- User explicitly requests manual review

**Interactive Merge Workflow**:
```bash
# Conflict detected
Conflict in docs/API.md:

GitHub Version (modified 2 hours ago):
  - New endpoint: POST /api/v1/routes/:id/rescue
  - Authentication: JWT required

Notion Version (modified 30 minutes ago):
  - New endpoint: POST /api/v1/routes/rescue
  - Authentication: API key required

Resolution options:
  [1] Keep GitHub version
  [2] Keep Notion version
  [3] Merge manually (opens editor)
  [4] Skip this file

Your choice [1-4]:
```

---

## Success Criteria

✅ **Bidirectional Consistency**:
- GitHub `docs/` directory mirrors Notion DSP Command Center structure
- All Notion pages have corresponding GitHub files
- No orphaned files or pages

✅ **Content Integrity**:
- Markdown formatting preserved during conversion
- Code blocks maintain syntax highlighting
- Internal links resolve correctly in both platforms

✅ **Metadata Tracking**:
- All synced files contain frontmatter with Notion page IDs
- Last sync timestamp recorded in `.claude/data/last-sync.json`
- Git commits reference Notion pages

✅ **Conflict Handling**:
- Conflicts detected and reported to user
- User prompted for resolution strategy
- No data loss during conflict resolution

---

## Output Example

```markdown
# Notion-GitHub Sync Complete ✅

**Sync Direction**: Bidirectional
**Sync Duration**: 4 minutes 32 seconds
**Timestamp**: 2025-10-24 10:35:00

---

## Changes Detected

### GitHub → Notion (8 files)

✅ `README.md` → DSP Command Center (main)
✅ `docs/ARCHITECTURE.md` → Technical Architecture
✅ `docs/API.md` → API Documentation
✅ `docs/features/vto.md` → VTO Feature
✅ `docs/workflows/rescue-operations.md` → Rescue Operations
✅ `docs/data/sacramento-geographic-data.md` → Sacramento Data
✅ `docs/integrations/cortex-mock.md` → Cortex Integration
✅ `docs/DEMO_MODE.md` → Demo Strategy

### Notion → GitHub (4 pages)

✅ Project Roadmap → `docs/ROADMAP.md`
✅ Feature Priorities → `docs/PRIORITIES.md`
✅ Stakeholder Feedback → `docs/FEEDBACK.md`
✅ Demo Checklist → `docs/DEMO_CHECKLIST.md`

---

## Conflicts Resolved

⚠️ **1 conflict detected and resolved**

**File**: `docs/API.md`
**GitHub Modified**: 2 hours ago (commit a1b2c3d4)
**Notion Modified**: 30 minutes ago

**Resolution**: Manual merge
- Kept GitHub endpoint structure: `POST /api/v1/routes/:id/rescue`
- Adopted Notion authentication update: JWT required (not API key)
- Combined both change sets into single authoritative version

---

## Sync Metadata

**GitHub Commit SHA**: a1b2c3d4e5f6
**Notion Pages Synced**: 12
**GitHub Files Synced**: 12
**Total Changes**: 16 (8 GitHub → Notion, 4 Notion → GitHub, 4 no change)

**Last Sync Timestamp**: 2025-10-24 10:35:00 UTC
**Next Recommended Sync**: 2025-10-25 10:00:00 UTC (daily sync)

---

## Verification Status

✅ Content hashes match between platforms
✅ All internal links resolve correctly
✅ No orphaned files or pages
✅ Frontmatter metadata updated
✅ Git commit pushed to GitHub
✅ Notion pages updated and visible

---

## Agent Activity Logged

**Agent**: @notion-mcp-specialist
**Status**: Completed
**Work Description**: Bidirectional Notion-GitHub documentation sync
**Files Changed**: 12 GitHub files, 12 Notion pages
**Notion Updates**: DSP Command Center, Brookside BI Home
**GitHub Commits**: 1 commit (a1b2c3d4)
**Next Steps**: Schedule daily automated sync via cron

---

🎉 **Documentation platforms are now in sync!**

**Notion**: https://www.notion.so/DSP-Command-Center-29686779099a80b0b894c316011da1e8
**GitHub**: [Repository Link]
```

---

## Automation Recommendations

### Daily Automated Sync (GitHub Actions)

```yaml
# .github/workflows/notion-sync.yml
name: Notion-GitHub Sync

on:
  schedule:
    - cron: '0 10 * * *'  # Daily at 10:00 AM UTC
  workflow_dispatch:  # Manual trigger

jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Sync Notion to GitHub
        run: |
          /dsp:sync-notion bidirectional --force
      - name: Commit changes
        run: |
          git config user.name "Notion Sync Bot"
          git config user.email "bot@brooksidebi.com"
          git add docs/
          git commit -m "docs: Daily Notion sync 🤖" || echo "No changes"
          git push
```

### Pre-Commit Hook (Local Development)

```bash
# .git/hooks/pre-commit
#!/bin/bash

# Check if docs/ directory has changes
if git diff --cached --name-only | grep -q '^docs/'; then
  echo "📝 Documentation changes detected, syncing to Notion..."
  /dsp:sync-notion github-to-notion
fi
```

---

## Error Handling

**If Notion MCP Connection Fails**:
1. Verify Notion MCP server running: `claude mcp list`
2. Check Notion API token: `echo $NOTION_API_KEY`
3. Retry connection: `claude mcp restart notion`

**If GitHub Push Fails**:
1. Check GitHub authentication: `git remote -v`
2. Verify branch permissions: `git push --dry-run`
3. Resolve merge conflicts: `git pull --rebase`

**If Markdown Conversion Errors**:
1. Validate Notion page structure
2. Check for unsupported block types
3. Manual conversion fallback with `@markdown-expert`

---

**Command Ready**: /dsp:sync-notion initialized for bidirectional documentation synchronization
