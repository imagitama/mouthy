import styled from '@emotion/styled'

import { DEFAULT_PAGE_DESC, DISCORD_URL } from '@/config'
import Heading from '@/components/heading'
import ErrorBoundary from '@/components/error-boundary'
import { ReactComponent as Logo } from '@/assets/images/logo.svg'

import Extension from './components/extension'
import Clubs from './components/clubs'
import Events from './components/events'
import Backup from './components/backup'
import Import from './components/import'
import diagramUrl from './assets/diagram.png'
import useScrolling from '@/hooks/useScrolling'
import { useCallback, useRef, useState } from 'react'
import Button from '@/components/button'
import { scrollToElement } from '@/utils'
import FormControls from '@/components/form-controls'
import CompatibilityTable from './components/compatibility'

const Root = styled.div``
const Section = styled.section`
  padding: 1rem 0;
  &:nth-child(even) {
    background-color: rgb(50, 50, 50);
  }
`
const Content = styled.div`
  max-width: 900px;
  margin: 0 auto;
`
const LogoAnchor = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
`
const StyledLogo = styled(Logo)`
  width: 5rem;
  height: 5rem;
  margin-right: 1rem;
`
const LogoText = styled.div`
  font-size: 200%;
  font-family: 'Prompt', sans-serif;
  text-align: center;
`
const SubTitle = styled(Heading)`
  display: block;
  text-align: center;
  font-size: 125%;
`
const BodyText = styled.p``
const Gap = styled.div`
  margin-top: 1rem;
`

const ScrollToEventsButton = styled(Button)`
  position: fixed;
  bottom: 0.25rem;
  left: 50%;
  transform: translateX(-25%);
  z-index: 999;
`

const ScrollToEvents = ({
  onClickScrollToEvents,
}: {
  onClickScrollToEvents: () => void
}) => {
  const [isVisible, setIsVisible] = useState(true)
  const onScroll = useCallback(
    (amount: number) => setIsVisible(amount < 50),
    []
  )
  useScrolling(onScroll)

  if (!isVisible) return null

  return (
    <ScrollToEventsButton
      onClick={onClickScrollToEvents}
      color="secondary"
      size="large"
      hollow={false}>
      Scroll To Events
    </ScrollToEventsButton>
  )
}

const Home = () => {
  const eventsRef = useRef<null | HTMLDivElement>(null)
  const onClickScrollToEvents = () => {
    if (!eventsRef.current) return
    scrollToElement(eventsRef.current)
  }
  return (
    <Root>
      <Section>
        <Content>
          <LogoAnchor href={'/'}>
            <StyledLogo />
            <LogoText>mouthy</LogoText>
          </LogoAnchor>
          <div>
            <SubTitle variant="h2">
              {DEFAULT_PAGE_DESC}
              <Gap />
              No AI/vibe-coding. No sign-up. No login. All in your browser using
              an extension.
            </SubTitle>
          </div>
          <BodyText style={{ textAlign: 'center', fontSize: '75%' }}>
            If you have issues, bug reports or feedback please join the Lippy{' '}
            <a href={DISCORD_URL}>Discord</a> and report it there.
          </BodyText>
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">How it works</Heading>
          <ol style={{ fontSize: '125%' }}>
            <li>Install the extension in your browser</li>
            <li>Fill out the event form</li>
            <li>Save the event (sends it to the extension)</li>
            <li>
              Open a new tab for each website and the extension will offer to
              pre-fill the fields
            </li>
            <li>You create the event yourself</li>
          </ol>
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">1. Install extension</Heading>
          <BodyText>
            You must install a Chrome/Firefox extension to take your event from
            this website and pre-fill it into others.
          </BodyText>
        </Content>
        <ErrorBoundary>
          <Extension />
        </ErrorBoundary>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">2. Define clubs</Heading>
          <BodyText>
            Paste the URL of the clubs you want to pre-fill with. The website
            uses the URL for opening a new tab for you.
          </BodyText>
          <Clubs />
          <FormControls>
            <Heading variant="h3">More platforms coming soon!</Heading>
          </FormControls>
        </Content>
      </Section>
      <Section>
        <Content ref={eventsRef}>
          <Heading variant="h2">3. Create event</Heading>
          <BodyText>
            Use this form to create your event. All stored in your browser (you
            can export it at the bottom of this page).
          </BodyText>
          <BodyText>
            <strong>
              Posters are NOT saved (your browser has a limit on how much it can
              save).
            </strong>
          </BodyText>
          <ErrorBoundary>
            <Events />
          </ErrorBoundary>
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">4. Pre-fill events</Heading>
          <BodyText>
            Once you have created an event using the above form, use one of
            these buttons to open a new tab in each website and a pop-up should
            appear asking if you want to pre-fill.
          </BodyText>
          <ErrorBoundary>
            <Import />
          </ErrorBoundary>
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">Compatibility</Heading>
          <CompatibilityTable />
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">Adding Platforms</Heading>
          <BodyText>Want to add a new platform? Anyone can open a PR:</BodyText>
          <ol>
            <li>
              Go to <a href="https://github.com/imagitama/mouthy">GitHub</a> and
              clone the repo
            </li>
            <li>
              Follow the instructions inside <code>web-app/README.md</code>
            </li>
            <li>
              Follow the instructions inside <code>webextension/README.md</code>
            </li>
            <li>
              Test the web app and extension together to verify it all works
            </li>
            <li>Submit a PR to the GitHub repo</li>
          </ol>
          <BodyText>
            If you have issues or bug reports please join the Lippy{' '}
            <a href={DISCORD_URL}>Discord</a> and report it there.
          </BodyText>
        </Content>
      </Section>
      <Section>
        <Content>
          <Heading variant="h2">Backup Data</Heading>
          <BodyText>
            Since everything is stored locally in your browser you can use this
            form to export from this browser to import into another.
          </BodyText>
          <ErrorBoundary>
            <Backup />
          </ErrorBoundary>
        </Content>
      </Section>
      <ScrollToEvents onClickScrollToEvents={onClickScrollToEvents} />
    </Root>
  )
}

export default Home
