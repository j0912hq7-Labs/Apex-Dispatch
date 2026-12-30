# Apex Dispatch · Distribution notes

[极限调度官网](https://j0912hq7-labs.github.io/Apex-Dispatch/) · [Windows x64](https://github.com/j0912hq7-Labs/Apex-Dispatch/releases/latest)

## Repository and application

This repository hosts the project pages, documentation and interactive demos. GitHub’s automatic source archives contain the contents of this repository. For the Windows application, choose the versioned **Windows-x64.zip** asset under Releases. The application has a Simplified Chinese interface. It runs in the extracted folder.

The routing demo uses the rule compiler shipped with Apex Dispatch 2.1. The six sample models and subscription data shown on the site are examples. The log demo measures a synthetic input using the product’s length estimator. The demos do not send requests to model providers.

## Components and attribution

- [Magpie](https://github.com/yetone/magpie) is an independent project by yetone and contributors. Version 0.1.8055 is bundled in the Windows package under `极限调度/runtime/Magpie/magpie.exe`. The original license and notices are in `licenses/Magpie-LICENSE.txt` and `licenses/Magpie-THIRD_PARTY_NOTICES.txt`.
- The Windows archive includes the Node.js runtime, WebView2 components and Gemini CLI files. See the corresponding licenses and notices in the distribution. The system WebView2 Runtime is required.
- The icon credits and source references are in `licenses/Icon-sources.md` and `licenses/Lobe-Icons-LICENSE.txt` within the Windows archive.
- This website uses two Latin subsets of [Geist](https://github.com/vercel/geist-font), distributed under the [SIL Open Font License](docs/OFL.txt). System fonts cover other writing systems.
- Product names and marks belong to their respective owners. Compatibility listings do not imply endorsement.

Third-party terms apply to their respective components. This repository does not grant a separate open-source license for the Apex Dispatch application.
