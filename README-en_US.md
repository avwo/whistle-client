# Whistle Client

[中文](./README.md) · English

[Whistle](https://github.com/avwo/whistle) is a powerful cross-platform network packet capture and debugging tool. This repository is the official desktop client, supporting:
- macOS (Apple Silicon / Intel)
- Windows
- Linux (Fedora / Ubuntu)

> If you are using it on a server or special device without a graphical interface, please use the command-line version of Whistle instead: https://github.com/avwo/whistle

# Installation
Please choose the installation steps for your operating system.

<details>
  <summary>macOS</summary>

##### 1. Choose the correct installer

Choose the corresponding version based on your Mac processor type:
- Apple Silicon chips (M1/M2/M3 series) → download the ARM 64-bit version: [Whistle-vx.y.z-mac-arm64.dmg](https://github.com/avwo/whistle-client/releases)
- Intel/AMD chips → download the x86_64 version: [Whistle-vx.y.z-mac-x64.dmg](https://github.com/avwo/whistle-client/releases)

##### 2. Installation steps

1. After downloading, double-click the downloaded `.dmg` file
2. Drag the Whistle icon to the Applications folder

   <img width="520" alt="install mac client" src="https://github.com/user-attachments/assets/ef60276a-520c-4f4c-8612-10bdac2df30a" />
3. If you encounter the following:
   - Prompt "Application already exists" → choose "Replace"
   - Unable to replace → please quit the running Whistle client first

##### 3. Security notice

Some enterprise security software may report false positives. Recommended:
- Choose "Allow" on first run
- If blocking continues, contact your IT department to add Whistle to the whitelist
</details>

<details>
  <summary>Windows</summary>

##### 1. Download the installer

Choose the appropriate version based on your permission requirements:

- [Recommended] Standard version (requires administrator privileges): [Whistle-vx.y.z-win-x64.exe](https://github.com/avwo/whistle-client/releases)
    > Supports full features, including pseudo-protocol (whistle://client)
- User version (no administrator privileges required): [Whistle-user-installer-vx.y.z-win-x64.exe](https://github.com/avwo/whistle-client/releases)
    > Feature limitation: does not support pseudo-protocol invocation

##### 2. Run the installer

After double-clicking the downloaded installer, you may see the following security prompts. Please follow the order below:

1. User Account Control prompt → click "Yes" to continue installation

   <img width="360" alt="image" src="https://github.com/avwo/whistle/assets/11450939/1b496557-6d3e-4966-a8a4-bd16ed643e28">
2. Installer wizard interface → follow the prompts step by step
</details>

<details>
  <summary>Linux (Fedora/Ubuntu)</summary>
This client currently supports two Linux distributions: Fedora and Ubuntu.

Download the installer:
- Intel/AMD 64-bit (x86_64): [Whistle-vx.y.z-linux-x86_64.AppImage](https://github.com/avwo/whistle-client/releases)
- ARM 64-bit (arm64): [Whistle-vx.y.z-linux-arm64.AppImage](https://github.com/avwo/whistle-client/releases)

#### Integrate into Linux via AppImageLauncher (Recommended)

AppImage files can run without installation, but they do not automatically appear in the system application menu. Using **AppImageLauncher**, you can automatically move the Whistle AppImage file to a unified directory (default: `~/Applications`), create desktop shortcuts and menu entries, and provide a native-like experience such as right-click "Update / Remove".

##### 1. Install AppImageLauncher

**Ubuntu / Debian**: add the PPA and install:

```bash
sudo add-apt-repository ppa:appimagelauncher-team/stable
sudo apt update
sudo apt install appimagelauncher
```

**Fedora**: download the corresponding `.rpm` package from [AppImageLauncher Releases](https://github.com/TheAssassin/AppImageLauncher/releases), then install it with `dnf`:

```bash
sudo dnf install ./appimagelauncher-*.rpm
```

> After installing AppImageLauncher, when you double-click any AppImage for the first time, the system may prompt you whether to set it as the default handler for AppImage files. Choose "Yes".

##### 2. Integrate the Whistle AppImage

After downloading the Whistle `.AppImage` file, add executable permission (if the file manager has not already done so):

```bash
chmod +x Whistle-*.AppImage
```

Then trigger integration in either of the following ways:

- **Method 1 (GUI)**: In the file manager, right-click the `.AppImage` file → **"Open with AppImageLauncher"**, or double-click the file directly. In the pop-up window, choose **"Integrate and run"**.
- **Method 2 (command line)**: Run in the terminal:

  ```bash
  ail-cli integrate ./Whistle-*.AppImage
  ```

AppImageLauncher will automatically move the file to `~/Applications/` and register the menu entry and icon.

##### 3. Usage and maintenance after integration

After integration is complete, you can search for and launch Whistle from the system application menu like a normal application. Right-click the Whistle icon in the menu; you can usually find an option such as "Remove from system" to completely remove the integration (delete the file and menu entry). When you need to update Whistle, download the new AppImage and run the integration operation again. AppImageLauncher will prompt you to replace the old version.

##### 4. Notes

- Whistle AppImage requires **glibc 2.25 or later**. Recent versions of Fedora and Ubuntu meet this requirement.
- If the AppImage fails to start, make sure `libfuse2` is installed (Ubuntu/Debian: `sudo apt install libfuse2`; Fedora usually includes FUSE support).
- After integration via AppImageLauncher, Whistle's data storage directory defaults to the client's independent directory. To continue using data from the command-line version, you still need to check `Use whistle's default storage directory` in the client's **Proxy Settings**, and make sure the command-line version is stopped to avoid configuration conflicts.

> For other installation methods, see: https://zhuanlan.zhihu.com/p/517734580
</details>

# Usage

### Starting the client
After installation, start it in the following ways:
1. Click the Whistle icon on the desktop
2. Or find Whistle in the system application menu

After startup, complete the necessary initial setup as follows (required on first run):
1. Open the `Whistle` menu item at the top of the client
2. Click `Install Root CA`: install the system root certificate, used to parse HTTPS requests
3. Enable `Set as System Proxy`: set the system proxy, used to capture system web requests

### Top menu

<img width="277" alt="Image" src="https://github.com/user-attachments/assets/ae22a3c9-ecda-4643-a4d5-de5c7173a828" />

1. `Proxy Settings`: see Proxy Settings below
2. `Install Root CA`: install the root certificate
3. `Check Update`: check whether there is a new version
4. `Set as System Proxy`: set the system proxy
5. `Start at Login`: whether to automatically start the Whistle client at login
6. `Restart`: restart the client
7. `Quit`: quit the client

### Proxy Settings

<img width="460" alt="Proxy Settings" src="https://github.com/user-attachments/assets/0ca0f123-96ff-41d7-8acf-7b3468d92605">

1. `Proxy Port`: required, proxy port, default is `8888`
2. `Socks Port`: add a Socksv5 proxy port
3. `Bound Host`: specify the network interface to listen on
4. `Proxy Auth`: set a username and password to authenticate requests passing through the proxy
5. `Bypass List`: allowlisted domains that are not proxied, supporting the following three formats:
   - IP: `127.0.0.1`
   - Domain: `www.test.com`
   - Wildcard: `*.test.com` (this includes all subdomains of `test.com`)
6. `Use whistle's default storage directory`: whether to switch storage back to the command-line version's directory, so that previous configuration data can be retained (after checking this, stop the command-line version, otherwise configurations may overwrite each other)

### Installing plugins

1. Click the Plugins tab in the left navigation bar
2. Click the Install button at the top
3. Enter plugin names in the pop-up window (installing multiple plugins at the same time is supported):
   - Separate multiple plugins with spaces or line breaks
   - You can specify a custom npm registry:
     - Add `--registry=registry address` directly after the plugin name
     - Or select a previously used registry from the drop-down list

<img width="1000" alt="install plugins" src="https://github.com/user-attachments/assets/53bfc7b1-81a8-4cdb-b874-c0f9ab58b65a" />

**Example** (install two plugins and use a domestic mirror):

```txt
w2 install --registry=https://registry.npmmirror.com whistle.script whistle.inspect
```

# FAQ

#### 1. After enabling the client's system proxy setting, some applications (such as Outlook, Word, etc.) may experience network connection issues
Check whether there are `captureError` abnormal requests in the capture view:

<img width="900" alt="captureError" src="https://github.com/avwo/whistle/assets/11450939/513ab963-a1a3-447a-ba84-147273451f78">

Add the domains with such exceptions to the `Bypass List` rules in `Proxy Settings`:

<img width="460" alt="Bypass List" src="https://github.com/avwo/whistle-client/assets/e0250e69-4fe5-4b6f-8638-6e64fdc306c7" />

#### 2. How do I update the client?
- Check for a new version: click the Whistle menu in the upper-left corner → Check Update → follow the prompts to complete the update
- Manually download the update: visit [GitHub Releases](https://github.com/avwo/whistle-client/releases) to download the latest version, and reinstall it according to the documentation above

#### 3. How do I sync previous data?
The Whistle client uses an independent storage directory by default. If you want to continue using the command-line version's directory, you can switch back to the command-line default directory via `Use whistle's default storage directory` in `Proxy Settings`:

<img width="470" alt="image" src="https://github.com/user-attachments/assets/ef6805d0-e05e-48bf-adbc-88677fd22b0c" />

> Note: Make sure only one Whistle instance accesses this directory at the same time. Running multiple instances simultaneously will cause configuration conflicts and data overwrites!

# Quick Start

For detailed usage guides and examples, see the official documentation: https://wproxy.org/docs/getting-started.html

# License

[MIT (see the LICENSE file for details)](./LICENSE)
