import fs from 'fs';
import ora from 'ora';
import path from 'path';
import { fileURLToPath } from 'url';

// 获取当前文件的目录路径
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * 命令模块加载器
 * 负责动态加载所有命令模块
 */
export class CommandLoader {
    /**
     * 递归获取目录下所有.ts或.js文件
     * @param dir 目录路径
     * @returns 文件路径数组
     */
    private static getCommandFiles(dir: string): string[] {
        let results: string[] = [];
        const list = fs.readdirSync(dir);
        
        list.forEach((file) => {
            file = path.resolve(dir, file);
            const stat = fs.statSync(file);
            if (stat && stat.isDirectory()) {
                results = [...results, ...this.getCommandFiles(file)];
            } else if ((file.endsWith('.ts') && !file.endsWith('.d.ts') && !file.endsWith('index.ts')) || 
                       (file.endsWith('.js') && !file.endsWith('index.js'))) {
                results.push(file);
            }
        });
        
        return results;
    }

    /**
     * 自动加载所有命令文件
     */
    public static async loadAllCommands(): Promise<void> {
        try {
            const srcCommandsDir = path.join(__dirname, '../commands');
            const distCommandsDir = path.join(__dirname, '../../dist/src/commands');
            const commandsDir = fs.existsSync(distCommandsDir) ? distCommandsDir : srcCommandsDir;
            const commandFiles = this.getCommandFiles(commandsDir);
            
            const importPromises = commandFiles.map(async (file) => {
                try {
                    const relativePath = path.relative(__dirname, file).replace(/\\/g, '/').replace('.ts', '.js');
                    const modulePath = `./${relativePath}`;
                    await import(modulePath);
                } catch (error) {
                    console.error(`Error loading command file: ${file}`);
                }
            });
            
            await Promise.all(importPromises);
        } catch (error) {
            console.error(error);
        }
    }
}