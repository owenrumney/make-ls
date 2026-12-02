import * as fs from "fs";
import * as path from "path";
import * as os from "os";
import { ExtensionContext, window, workspace } from "vscode";
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
} from "vscode-languageclient/node";

let client: LanguageClient | undefined;

export function activate(context: ExtensionContext): void {
  const serverPath = getServerPath(context);
  if (!serverPath) {
    return;
  }

  const serverOptions: ServerOptions = {
    run: { command: serverPath },
    debug: { command: serverPath },
  };

  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: "file", language: "makefile" }],
  };

  client = new LanguageClient(
    "make-ls",
    "Makefile Language Server",
    serverOptions,
    clientOptions,
  );

  client.start();
}

export function deactivate(): Thenable<void> | undefined {
  if (!client) {
    return undefined;
  }
  return client.stop();
}

function getServerPath(context: ExtensionContext): string | undefined {
  // A configured path is passed to spawn as-is so PATH lookups still work.
  const config = workspace.getConfiguration("make-ls");
  const customPath = config.get<string>("serverPath");
  if (customPath) {
    return customPath;
  }

  // Platform-specific extensions bundle exactly one binary in bin/.
  const binaryName = os.platform() === "win32" ? "make-ls.exe" : "make-ls";
  const bundled = path.join(context.extensionPath, "bin", binaryName);
  if (!fs.existsSync(bundled)) {
    window.showErrorMessage(
      `make-ls: no bundled server for ${os.platform()}-${os.arch()}. Set "make-ls.serverPath" to a make-ls executable, then reload the window.`,
    );
    return undefined;
  }
  return bundled;
}
