#!/usr/bin/env node

import { Command } from 'commander';
import { glob } from 'glob';
import ignore from 'ignore';
import fs from 'fs';
import path from 'path';

const program = new Command();

program
  .name('prompt-packer')
  .description('Pack codebase context into a single file for LLMs')
  .argument('[path]', 'directory path to scan (default: current directory)')
  .option('-o, --output <filename>', 'output filename', 'prompt_bundle.md')
  .action(async (directoryPath = '.', options) => {
    try {
      console.log('🔍 Scanning directory...');
      
      // 1. SYSTEM JUNK (Always remove completely)
      const systemExcludedFolders = [
          'node_modules', '.git', 'dist', 'build', '.next', 'out', 'coverage', 
          '.vscode', '.idea', '__pycache__', '.mw', '.fw', '.github', 'tmp', 'temp'
      ];
      
      const systemExcludedFiles = [
          'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'bun.lockb', 
          'composer.lock', 'Gemfile.lock' // LICENSE is now allowed unless packignored
      ];

      const binaryExtensions = [
          '.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico', '.webp',
          '.pdf', '.zip', '.tar', '.gz', '.7z', '.rar',
          '.exe', '.bin', '.dll', '.so', '.dylib', '.class',
          '.mp4', '.mp3', '.wav', '.mov', '.avi',
          '.pyc', '.wasm', '.ttf', '.woff', '.woff2', '.eot'
      ];

      // 2. Load .packignore (The Ghost Filter)
      let packignoreContent = '';
      const packignorePath = path.join(directoryPath, '.packignore');
      if (fs.existsSync(packignorePath)) {
          packignoreContent = fs.readFileSync(packignorePath, 'utf8');
          console.log('🛡️  .packignore loaded (Ghost Mode Active).');
      }
      const igPack = ignore().add(packignoreContent);
      
      // 3. Scan Files
      const allFiles = await glob('**/*', { 
        cwd: directoryPath,
        dot: true,
        nodir: true,
        ignore: ['**/node_modules/**', '**/.*/**', '**/dist/**', '**/build/**'] 
      });
      
      let systemSkipped = 0;
      let ghostFiles = [];
      let activeFiles = [];
      
      // 4. Processing Loop
      for (const file of allFiles) {
        const folder = file.split('/')[0];
        const fileName = path.basename(file);
        const fileExtension = path.extname(file).toLowerCase();

        // Level 1: Hard Deletion (System Junk)
        const isSystemExcluded = 
            systemExcludedFolders.includes(folder) ||
            binaryExtensions.includes(fileExtension) ||
            systemExcludedFiles.includes(fileName);

        if (isSystemExcluded) {
            systemSkipped++;
            continue;
        }

        if (fileName === options.output || fileName === '.packignore') continue;

        // Level 2: Check Ghost Mode (.packignore)
        if (igPack.ignores(file)) {
            ghostFiles.push(file); // Keep it, but mark as ghost
        } else {
            activeFiles.push(file); // Keep full content
        }
      }
      
      if (activeFiles.length === 0 && ghostFiles.length === 0) {
        console.log('❌ No files found.');
        return;
      }
      
      console.log(`✅ Active Code: ${activeFiles.length} files`);
      console.log(`👻 Ghost Files: ${ghostFiles.length} files (Secured)`);
      
      // 5. Generate Output
      // Merge lists for Tree View so AI sees full structure
      const allIncludedFiles = [...activeFiles, ...ghostFiles].sort();
      const tree = generateTree(allIncludedFiles);
      
      let fileContent = `# Context Bundle\n\n`;
      fileContent += `> **Stats:** ${activeFiles.length} Active Files | ${ghostFiles.length} Ghost Files\n`;
      fileContent += `> **Note:** Ghost files are listed but content is hidden for security.\n\n`;
      
      fileContent += '## Project Structure\n```text\n' + tree + '\n```\n\n';
      fileContent += '## File Contents\n';
      
      let totalChars = 0;
      
      // Process Active Files
      for (const file of activeFiles) {
        try {
          const filePath = path.join(directoryPath, file);
          const content = fs.readFileSync(filePath, 'utf8');
          const ext = path.extname(file).substring(1) || 'txt';
          
          fileContent += `<file path="${file}">\n`;
          fileContent += '```' + ext + '\n'; 
          fileContent += content;
          fileContent += '\n```\n';
          fileContent += `</file>\n\n`;
          totalChars += content.length;
        } catch (e) { console.warn(`⚠️ Error reading ${file}`); }
      }

      // Process Ghost Files (Placeholders only)
      for (const file of ghostFiles) {
        const filePath = path.join(directoryPath, file);
        let size = 'Unknown';
        try {
            const stats = fs.statSync(filePath);
            size = (stats.size / 1024).toFixed(1) + ' KB';
        } catch(e) {}

        fileContent += `<file path="${file}">\n`;
        fileContent += `// 🔒 [SECURED ASSET]\n`;
        fileContent += `// Content hidden via .packignore\n`;
        fileContent += `// File Size: ${size}\n`;
        fileContent += `</file>\n\n`;
      }
      
      const outputName = options.output;
      fs.writeFileSync(outputName, fileContent);
      
      const estimatedTokens = Math.ceil(totalChars / 4);
      console.log(`\n🎉 Done! Created: \x1b[32m${outputName}\x1b[0m`);
      console.log(`📊 Active Token Count: ~${estimatedTokens.toLocaleString()}`);

    } catch (e) {
      console.error('Fatal Error:', e.message);
      process.exit(1);
    }
  });

// Tree Helper
function generateTree(files) {
  const tree = new Map();
  files.forEach(file => {
    const parts = file.split('/');
    let current = tree;
    parts.forEach(part => {
      if (!current.has(part)) current.set(part, new Map());
      current = current.get(part);
    });
  });
  return printTree(tree, 0, []);
}

function printTree(node, depth, prefixes) {
  let output = '';
  const entries = Array.from(node.entries());
  entries.forEach(([key, value], index) => {
    const isLast = index === entries.length - 1;
    const prefix = prefixes.join('');
    const connector = isLast ? '└── ' : '├── ';
    output += prefix + connector + key + '\n';
    if (value.size > 0) {
      const newPrefixes = [...prefixes, isLast ? '    ' : '│   '];
      output += printTree(value, depth + 1, newPrefixes);
    }
  });
  return output;
}

program.parse(process.argv);