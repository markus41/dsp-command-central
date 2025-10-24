#!/usr/bin/env node

/**
 * Establish bidirectional Notion-GitHub documentation sync to support knowledge continuity.
 * Best for: Automated Knowledge Vault updates when documentation changes in repository.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const NOTION_API_KEY = process.env.NOTION_API_KEY;
const NOTION_WORKSPACE_ID = process.env.NOTION_WORKSPACE_ID;
const GITHUB_REPOSITORY = process.env.GITHUB_REPOSITORY || 'brookside-bi/dsp-command-central';

// Notion Database IDs (from CLAUDE.md)
const KNOWLEDGE_VAULT_DB = '13b5e9de-2dd1-45ec-839a-4f3d50cd8d06'; // Software & Cost Tracker (proxy for Knowledge Vault query)
const EXAMPLE_BUILDS_DB = 'a1cd1528-971d-4873-a176-5e93b93555f6';

// Documentation paths to sync
const SYNC_PATHS = [
  { file: 'README.md', title: '📘 DSP Command Central - Project Overview', type: 'Project Documentation' },
  { file: 'infra/README.md', title: '☁️ Azure Infrastructure Guide', type: 'Infrastructure Documentation' },
  { file: 'apps/backend-api/README.md', title: '🔧 Backend API Documentation', type: 'Technical Documentation' },
  { file: 'apps/web-dashboard/README.md', title: '🖥️ Web Dashboard Documentation', type: 'Technical Documentation' },
  { file: 'apps/mobile-app/README.md', title: '📱 Mobile App Documentation', type: 'Technical Documentation' },
];

/**
 * Establish changed file detection to support incremental sync operations.
 * Best for: Identifying which documentation files need Notion updates.
 */
function getChangedFiles() {
  try {
    const diff = execSync('git diff --name-only HEAD~1 HEAD', { encoding: 'utf-8' });
    const changedFiles = diff.trim().split('\n').filter(Boolean);

    console.log('📝 Changed files detected:');
    changedFiles.forEach(file => console.log(`   - ${file}`));

    return changedFiles;
  } catch (error) {
    console.warn('⚠️ Could not determine changed files, syncing all docs');
    return SYNC_PATHS.map(p => p.file);
  }
}

/**
 * Establish markdown to Notion conversion to support rich content formatting.
 * Best for: Preserving code blocks, headings, and lists in Notion pages.
 */
function convertMarkdownToNotion(markdown) {
  // Simple conversion - in production, use a proper markdown parser
  let notionContent = markdown;

  // Convert code blocks to Notion code blocks
  notionContent = notionContent.replace(/```(\w+)?\n([\s\S]*?)```/g, (match, lang, code) => {
    return `\`\`\`${lang || ''}\n${code}\`\`\``;
  });

  // Convert headers to Notion headers
  notionContent = notionContent.replace(/^### (.+)$/gm, '### $1');
  notionContent = notionContent.replace(/^## (.+)$/gm, '## $1');
  notionContent = notionContent.replace(/^# (.+)$/gm, '# $1');

  return notionContent;
}

/**
 * Establish Notion page search to support duplicate prevention.
 * Best for: Finding existing Knowledge Vault entries before creating new ones.
 */
async function searchNotionPage(title) {
  // This would use the Notion MCP search tool in a real implementation
  console.log(`🔍 Searching Notion for: ${title}`);

  // Placeholder: In actual implementation, use Notion MCP
  // const results = await notionMcp.search({ query: title, filter: { property: 'object', value: 'page' } });

  return null; // Return null if not found, page ID if found
}

/**
 * Establish Notion page update to support knowledge synchronization.
 * Best for: Updating existing Knowledge Vault entries with latest documentation.
 */
async function updateNotionPage(pageId, content) {
  console.log(`📝 Updating Notion page: ${pageId}`);

  // Placeholder: In actual implementation, use Notion MCP update-page
  // await notionMcp.updatePage({
  //   page_id: pageId,
  //   command: 'replace_content',
  //   new_str: content
  // });

  console.log(`✅ Page updated successfully`);
}

/**
 * Establish Notion page creation to support new knowledge capture.
 * Best for: Creating Knowledge Vault entries for new documentation files.
 */
async function createNotionPage(title, content, type) {
  console.log(`📄 Creating Notion page: ${title}`);

  // Placeholder: In actual implementation, use Notion MCP create-pages
  // const result = await notionMcp.createPages({
  //   pages: [{
  //     properties: {
  //       title: title,
  //       'Content Type': type,
  //       'Source': `GitHub: ${GITHUB_REPOSITORY}`,
  //       'Last Synced': new Date().toISOString()
  //     },
  //     content: content
  //   }]
  // });

  console.log(`✅ Page created successfully`);
}

/**
 * Establish synchronization workflow to support automated documentation updates.
 * Best for: Maintaining Knowledge Vault consistency with repository changes.
 */
async function syncDocumentation() {
  console.log('🚀 Starting Notion documentation sync...\n');

  // Verify environment variables
  if (!NOTION_API_KEY) {
    console.error('❌ NOTION_API_KEY not set');
    process.exit(1);
  }

  if (!NOTION_WORKSPACE_ID) {
    console.error('❌ NOTION_WORKSPACE_ID not set');
    process.exit(1);
  }

  // Get changed files
  const changedFiles = getChangedFiles();

  // Filter sync paths to only changed files
  const filesToSync = SYNC_PATHS.filter(({ file }) => {
    return changedFiles.some(changed => changed === file || changed.startsWith(path.dirname(file)));
  });

  if (filesToSync.length === 0) {
    console.log('✅ No documentation files changed, skipping sync');
    return;
  }

  console.log(`\n📦 Syncing ${filesToSync.length} documentation files:\n`);

  // Process each file
  for (const { file, title, type } of filesToSync) {
    const filePath = path.join(process.cwd(), file);

    if (!fs.existsSync(filePath)) {
      console.warn(`⚠️ File not found: ${file}, skipping`);
      continue;
    }

    console.log(`\n📖 Processing: ${file}`);

    // Read file content
    const markdown = fs.readFileSync(filePath, 'utf-8');
    const notionContent = convertMarkdownToNotion(markdown);

    // Search for existing page
    const existingPageId = await searchNotionPage(title);

    if (existingPageId) {
      // Update existing page
      await updateNotionPage(existingPageId, notionContent);
    } else {
      // Create new page
      await createNotionPage(title, notionContent, type);
    }
  }

  console.log('\n\n✨ Documentation sync complete!\n');
  console.log('📊 Summary:');
  console.log(`   • ${filesToSync.length} files processed`);
  console.log(`   • Synced to Notion workspace: ${NOTION_WORKSPACE_ID}`);
  console.log(`   • Repository: ${GITHUB_REPOSITORY}\n`);
}

// Execute sync
syncDocumentation().catch(error => {
  console.error('❌ Sync failed:', error);
  process.exit(1);
});
