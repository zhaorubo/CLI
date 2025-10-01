import { InjectCommand } from "../../decorators/InjectCommand.js";
import { BaseCommand } from "./BaseCommand.js";

/**
 * @author Popo
 * @date 2025/10/20
 */
@InjectCommand("file")
export class FileCommand extends BaseCommand {
    action(): void {
        console.log(`执行文件命令`);
    }
}