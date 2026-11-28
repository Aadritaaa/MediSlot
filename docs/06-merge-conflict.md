# Git Merge Conflict Resolution Case Study

## 1. Scenario Context
Two branches diverged simultaneously from \`main\`:
- \`feature/appointment-status-colors\` (PR #28): modified status styling in \`README.md\`.
- \`feature/appointment-status-icons\` (PR #29): modified the exact same lines to add status icons.

When PR #28 was merged into \`main\`, PR #29 encountered a Git conflict:
\`\`\`
<<<<<<< HEAD
Status Icons Active: Appointments labeled with visual emoji icons.
=======
Status Colors Active: Appointments visually highlighted by state palette.
>>>>>>> main
\`\`\`

## 2. Resolution Methodology
1. Checked out the conflicting branch: \`git checkout feature/appointment-status-icons\`.
2. Pulled target branch: \`git pull origin main\`.
3. Manually resolved the conflicting file (\`README.md\`) by synthesizing both features:
\`\`\`markdown
Status Colors & Icons Active: Appointments visually highlighted by state color palette and status indicator badges.
\`\`\`
4. Staged and committed the resolution:
\`\`\`bash
git add README.md
git commit -m "fix(merge): resolve conflict in appointments view combining colors and icons"
git push origin feature/appointment-status-icons
\`\`\`
5. Merged the revised PR #29 cleanly into \`main\`.
