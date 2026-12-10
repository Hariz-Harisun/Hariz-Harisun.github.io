// scripts/dev-all.mjs
import { spawn } from 'child_process';
import path from 'path';

const rootDir = process.cwd();

const server = spawn('node', ['--watch', 'server/server.js'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

const nextApp = spawn('npx', ['next', 'dev'], {
  cwd: rootDir,
  stdio: 'inherit',
  shell: true
});

process.on('SIGINT', () => {
  server.kill();
  nextApp.kill();
  process.exit();
});
