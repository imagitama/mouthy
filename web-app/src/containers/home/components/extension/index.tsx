import styled from '@emotion/styled'
import CheckIcon from '@mui/icons-material/Check'

import changelogText from '../../../../../../CHANGELOG.md?raw'

import { BrowserFamily, getBrowserFamily } from '@/utils/browsers'

import ErrorMessage from '@/components/error-message'
import { colorPalette } from '@/config'
import ErrorBoundary from '@/components/error-boundary'
import {
  CHROME_BETA_EXTENSION_URL,
  CHROME_EXTENSION_URL,
  FIREFOX_BETA_EXTENSION_URL,
  FIREFOX_EXTENSION_URL,
  getIsVersionOutdated,
  getIsVersionVeryOutdated,
  LATEST_BETA_VERSION,
  LATEST_VERSION,
} from '@/extension'
import { useEffect, useRef, useState } from 'react'
import WarningMessage from '@/components/warning-message'
import CheckboxInput from '@/components/checkbox-input'
import useMouthy from '@/hooks/useMouthy'
import Expander from '@/components/expander'
import Heading from '@/components/heading'
import Columns from '@/components/columns'
import Column from '@/components/column'

import chromeLoadUnpackedUrl from './assets/chrome-load-unpacked.png'
import firefoxLoadTemporaryUrl from './assets/firefox-load-temporary.png'
import Centred from '@/components/centred'
import DownloadExtensionButton from '@/components/download-extension-button'
import HintText from '@/components/hint-text'
import { InfoIconWithTooltip } from '@/components/tooltip'
import DialogButton from '@/components/dialog-button'
import Markdown from '@/components/markdown'

const InstalledVersion = styled.div``

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colorPalette.positive};
`

const Root = styled.div``

const StyledCheckIcon = styled(CheckIcon)`
  font-size: 150%;
  margin-right: 0.5rem;
`
const Screenshot = styled.img`
  margin: 0.5rem 0;
  box-shadow: 0 0 1rem #000;
`

const ExtensionStatus = () => {
  const [installedVersion, setInstalledVersion] = useState('')
  const installedVersionRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        setInstalledVersion(installedVersionRef.current!.textContent)
      }
    })

    observer.observe(installedVersionRef.current!, {
      characterData: true, // edits to an existing text node
      childList: true, // text node added/removed (textContent = '...')
      subtree: true, // include descendants
    })
  }, [])

  const isOutdated = getIsVersionOutdated(installedVersion)
  const isVeryOutdated = getIsVersionVeryOutdated(installedVersion)

  return (
    <>
      {/* revealed by extension */}
      <InstalledVersion
        id="extension-installed-version"
        style={{ display: 'none' }}>
        <Wrapper>
          <StyledCheckIcon /> Installed version: &nbsp;{' '}
          <span
            id="extension-installed-version-number"
            ref={installedVersionRef}></span>
        </Wrapper>
      </InstalledVersion>
      {isVeryOutdated === true ? (
        <ErrorMessage title="" hintText="">
          Your extension is very outdated. You must upgrade to continue.
        </ErrorMessage>
      ) : isOutdated === true ? (
        <WarningMessage>
          Your extension is outdated. It will work but it is missing new
          features and bug fixes.
        </WarningMessage>
      ) : null}
    </>
  )
}

const BetaForm = () => {
  const [data, storeData] = useMouthy()
  return (
    <>
      <Centred>
        <CheckboxInput
          label="Use beta"
          value={data.isBeta === true}
          onChange={(newVal) => storeData({ ...data, isBeta: newVal })}
        />
      </Centred>
      {data.isBeta && (
        <Expander defaultExpanded={true}>
          <Centred>Latest beta version: {LATEST_BETA_VERSION}</Centred>
          <Columns padding>
            <Column padding>
              <Heading variant="h4">Chrome</Heading>
              <DownloadExtensionButton
                url={CHROME_BETA_EXTENSION_URL}
                name="Chrome Beta"
              />
              <ol>
                <li>Download the beta ZIP and extract anywhere</li>
                <li>
                  Go to{' '}
                  <a
                    href="chrome://extensions"
                    target="_blank"
                    rel="noopener noreferrer">
                    chrome://extensions
                  </a>{' '}
                  (you might need to copy this URL into a new tab)
                </li>
                <li>
                  Load unpacked extension:
                  <br />
                  <Screenshot
                    src={chromeLoadUnpackedUrl}
                    alt="Chrome load unpacked extension screenshot"
                    width="75%"
                  />
                </li>
                <li>Select the extension directory</li>
                <li>Done - reload this page</li>
              </ol>
            </Column>
            <Column padding>
              <Heading variant="h4">Firefox</Heading>
              <DownloadExtensionButton
                url={FIREFOX_BETA_EXTENSION_URL}
                name="Firefox Beta"
              />
              <ol>
                <li>Download the beta ZIP</li>
                <li>
                  Go to{' '}
                  <a
                    href="about:debugging#/runtime/this-firefox"
                    target="_blank"
                    rel="noopener noreferrer">
                    about:debugging#/runtime/this-firefox
                  </a>{' '}
                  (you might need to copy this URL into a new tab)
                </li>
                <li>
                  Load temporary add-on:
                  <br />
                  <Screenshot
                    src={firefoxLoadTemporaryUrl}
                    alt="Firefox load temporary add-on screenshot"
                    width="75%"
                  />
                </li>
                <li>Select the ZIP file</li>
                <li>Done - reload this page</li>
              </ol>
            </Column>
          </Columns>
        </Expander>
      )}
    </>
  )
}

const Extension = () => {
  const browserFamily = getBrowserFamily()

  if (browserFamily === BrowserFamily.Other)
    return (
      <ErrorMessage>
        Your browser is not supported (Chrome-like or Firefox only)
      </ErrorMessage>
    )

  return (
    <ErrorBoundary>
      <Root>
        <Centred>
          <DownloadExtensionButton
            url={
              browserFamily === BrowserFamily.Firefox
                ? FIREFOX_EXTENSION_URL
                : CHROME_EXTENSION_URL
            }
            name={browserFamily}
            isDisabled={browserFamily === BrowserFamily.Firefox}
          />
          <br />
          <HintText>
            The Firefox extension is pending approval. For now please use the
            beta below.
          </HintText>
          <br />
          <br />
          Latest version: &nbsp; {LATEST_VERSION}{' '}
          <DialogButton
            dialog={
              <>
                <Markdown source={changelogText} />
              </>
            }
            size="small"
            color="secondary">
            Changelog
          </DialogButton>
          <br />
          <ExtensionStatus />
        </Centred>
        <BetaForm />
      </Root>
    </ErrorBoundary>
  )
}

export default Extension
