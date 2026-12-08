import styled from '@emotion/styled'

import CheckIcon from '@mui/icons-material/Check'
import DownloadIcon from '@mui/icons-material/Download'

import { BrowserFamily, getBrowserFamily } from '@/utils/browsers'

import Button from '@/components/button'
import ErrorMessage from '@/components/error-message'
import { colorPalette } from '@/config'
import ErrorBoundary from '@/components/error-boundary'
import {
  CHROME_EXTENSION_URL,
  FIREFOX_EXTENSION_URL,
  getIsVersionOutdated,
  getIsVersionVeryOutdated,
  LATEST_VERSION,
} from '@/extension'
import { useEffect, useRef, useState } from 'react'
import WarningMessage from '@/components/warning-message'

const InstalledVersion = styled.div``

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${colorPalette.positive};
`

const Root = styled.div`
  text-align: center;
`

const StyledCheckIcon = styled(CheckIcon)`
  font-size: 150%;
  margin-right: 0.5rem;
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
        <Button
          size="large"
          icon={<DownloadIcon />}
          url={
            browserFamily === BrowserFamily.Firefox
              ? FIREFOX_EXTENSION_URL
              : CHROME_EXTENSION_URL
          }>
          Install {browserFamily} Extension
        </Button>
        <br />
        <br />
        Latest version: &nbsp; {LATEST_VERSION}
        <br />
        <ExtensionStatus />
      </Root>
    </ErrorBoundary>
  )
}

export default Extension
