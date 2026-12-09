import { useState } from 'react'
import styled from '@emotion/styled'

import { CreateButton, DeleteButton } from '@/components/button'
import Table, {
  TableBody,
  TableCell,
  TableRow,
} from '@/components/responsive-table'
import UrlInput from '@/components/url-input'
import Heading from '@/components/heading'
import useMouthy, { StoredIntegrationData } from '@/hooks/useMouthy'
import ErrorBoundary from '@/components/error-boundary'
import NoResultsMessage from '@/components/no-results-message'
import integrations, { Integration } from '@/integrations'
import HintText from '@/components/hint-text'

const StyledHeading = styled(Heading)`
  margin: 0.5rem 0 !important;
`

const ClubForm = ({ integration }: { integration: Integration }) => {
  const [data, store] = useMouthy()
  const [url, setUrl] = useState('')

  // console.debug('ClubForm.render', url)

  const existingItems: StoredIntegrationData[] =
    data.integrations.filter((integ) => integ.name === integration.name) || null

  const onClickAdd = () => {
    console.debug(`ClubForm.add`, name, url)

    const clubId = integration.getClubId(url)
    const value = {
      clubId,
    }

    const item: StoredIntegrationData = {
      name: integration.name,
      rawValue: { url },
      value,
    }

    store({
      ...data,
      integrations: existingItems.length
        ? data.integrations.map((integ) =>
            integ.name === integration.name ? item : integ
          )
        : data.integrations.concat(item),
    })
  }

  const onClickDelete = (item: StoredIntegrationData) =>
    store({
      ...data,
      integrations: data.integrations.filter(
        (integ) => integ.rawValue.url !== item.rawValue.url
      ),
    })

  const matchingClubId = integration.getClubId(url)
  const isValid =
    url &&
    matchingClubId &&
    existingItems.find((item) => item.value.clubId === matchingClubId) ===
      undefined
      ? true
      : false

  return (
    <ErrorBoundary>
      <StyledHeading variant="h3">{integration.label}</StyledHeading>
      <Table size="small" noMinWidth>
        <TableBody>
          {existingItems.length ? (
            existingItems.map((item) => (
              <TableRow key={item.rawValue.url}>
                <TableCell width="70%">
                  <a
                    href={item.rawValue.url}
                    target="_blank"
                    rel="noopener noreferrer">
                    {item.rawValue.url}
                  </a>
                </TableCell>
                <TableCell width="15%"></TableCell>
                <TableCell width="15%">
                  <DeleteButton
                    onClick={() => onClickDelete(item)}
                    size="small"
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3}>
                <NoResultsMessage>No clubs added yet</NoResultsMessage>
              </TableCell>
            </TableRow>
          )}
          <TableRow>
            <TableCell width="70%">
              <UrlInput onChange={setUrl} fullWidth />
              <HintText>eg. {integration.exampleUrl}</HintText>
            </TableCell>
            <TableCell width="15%"></TableCell>
            <TableCell width="15%">
              <CreateButton onClick={onClickAdd} isDisabled={!isValid}>
                Add
              </CreateButton>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </ErrorBoundary>
  )
}

const Clubs = () => {
  const [data] = useMouthy()
  return (
    <ErrorBoundary>
      {integrations
        .filter((integ) =>
          data.isBeta !== true ? integ.isBeta !== true : true
        )
        .map((integ) => (
          <ClubForm key={integ.name} integration={integ} />
        ))}
    </ErrorBoundary>
  )
}

export default Clubs
