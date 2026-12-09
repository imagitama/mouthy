import React from 'react'
import { Route, Switch } from 'react-router-dom'
import CssBaseline from '@mui/material/CssBaseline'
import { useHead } from '@unhead/react'
import styled from '@emotion/styled'

import HomeContainer from '@/containers/home'
import ErrorContainer from '@/containers/error'
import PrivacyPolicyContainer from '@/containers/privacy-policy'

import ErrorBoundary from '@/components/error-boundary'
import { Helmet } from '@unhead/react/helmet'
import { DEFAULT_PAGE_DESC } from './config'
import Link from './components/link'

const DEFAULT_PAGE_TITLE = 'Mouthy'

const StyledFooter = styled.div`
  text-align: center;
  margin: 0.25rem 0;
`

const Footer = () => (
  <StyledFooter>
    &copy; {new Date().getFullYear()}{' '}
    <a href="https://www.jaredwilliams.com.au">Jared Williams</a> |{' '}
    <Link to={'/privacy-policy'}>Privacy Policy</Link>
  </StyledFooter>
)

export default () => {
  useHead({
    titleTemplate: (title) =>
      `${title || DEFAULT_PAGE_TITLE} - ${DEFAULT_PAGE_DESC}`,
  })
  return (
    <ErrorBoundary>
      <Helmet>
        {/* <title></title> */}
        <meta name="description" content={DEFAULT_PAGE_DESC} />
      </Helmet>
      <CssBaseline />
      <Switch>
        <Route
          exact
          path="/privacy-policy"
          component={PrivacyPolicyContainer}
        />
        <Route exact path="/" component={HomeContainer} />
        <Route
          component={() => (
            <ErrorContainer code={404} message="Page not found" />
          )}
        />
      </Switch>
      <Footer />
    </ErrorBoundary>
  )
}
