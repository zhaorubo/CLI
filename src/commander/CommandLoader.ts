import { readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

/**
 * @author Popo
 * @date 2025/10/02
 * @description 动态加载所有命令文件
 */
export class CommandLoader {
    /**
     * 自动加载所有命令文件
     */
    public static async loadAllCommands(): Promise<void> {
        const __filename = fileURLToPath(import.meta.url);
        const __dirname = dirname(__filename);
        const commandsDir = join(__dirname, './commands');
        
        try {
            const files = readdirSync(commandsDir);
            
            // 过滤出所有的 Command.js 文件（除了 BaseCommand.js 和 index.js）
            const commandFiles = files.filter(file => 
                file.endsWith('Command.js') && 
                file !== 'BaseCommand.js' && 
                file !== 'index.js'
            );
            
            // 动态导入所有命令文件
            const importPromises = commandFiles.map(file => {
                const modulePath = `./commands/${file}`;
                return import(modulePath);
            });
            
            await Promise.all(importPromises);
            console.log(`已自动加载 ${commandFiles.length} 个命令文件:`, commandFiles);
        } catch (error) {
            console.error('加载命令文件时出错:', error);
        }
    }
}