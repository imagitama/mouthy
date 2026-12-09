import Markdown from '@/components/markdown'
import { DISCORD_URL, EMAIL } from '@/config'

const PrivacyPolicyContainer = () => (
  <Markdown
    source={`# Privacy Policy

Last updated: December 9, 2026

Mouthy ("the extension") lets you insert data saved on https://mouthy.work into other websites you choose.

## What the extension accesses

The extension reads data that https://mouthy.work stores in your browser's local storage. It uses this data only to fill it into other websites, and only after you approve each insertion.

## What the extension stores

The extension uses the browser's local storage API to save "club URLs" and "event data" and settings you provide on your device. This information never leaves your device and is removed when you uninstall the extension and if you clear your storage.

## What we do with your data

- We do not collect your data, transmit it to our servers, or store it anywhere else.
- We do not sell your data, share it with third parties, or use it for advertising, analytics, or any purpose unrelated to the extension's function.
- We do not use any tracking or analytics tools.

## Permissions

The extension requests only the permissions it needs: access to https://mouthy.work to read your data, access to the supported websites to insert it, and storage to save "club URLs" and "event data" and settings.

## Changes

If this policy changes, we will update the date above.

## Contact

Email us at ${EMAIL} or join our [Discord](${DISCORD_URL}).`}
  />
)

export default PrivacyPolicyContainer
