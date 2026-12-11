import styled from '@emotion/styled'

import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CloseIcon from '@mui/icons-material/Close'

import editableFields from '@/editable-fields/events'
import integrations, { CompatibilityValue } from '@/integrations'

import Table from '@/components/responsive-table'
import { TableBody } from '@/components/responsive-table'
import { TableCell } from '@/components/responsive-table'
import { TableHead } from '@/components/responsive-table'
import { TableRow } from '@/components/responsive-table'
import StatusText from '@/components/status-text'
import { InfoIconWithTooltip } from '@/components/tooltip'
import { Fragment } from 'react'

const StyledStatus = styled.div`
  max-width: 150px;
`
const Label = styled.div`
  white-space: normal;
  font-size: 75%;
`

const Status = ({ value }: { value: CompatibilityValue }) => {
  const isCompatible = Array.isArray(value) ? value[0] : value
  const text = Array.isArray(value) ? (
    <StyledStatus>
      {value[0] ? <CheckCircleIcon /> : <CloseIcon />}
      <Label>{value[1]}</Label>
    </StyledStatus>
  ) : value ? (
    <CheckCircleIcon />
  ) : (
    <CloseIcon />
  )

  return <StatusText positivity={isCompatible ? 1 : -1}>{text}</StatusText>
}

const fields = editableFields.filter((field) => field.name !== 'settings')

const CompatibilityTable = () => {
  return (
    <Table>
      <TableHead>
        <TableRow>
          <TableCell />
          {fields.map((field) => (
            <TableCell key={field.name}>{field.label}</TableCell>
          ))}
          <TableCell>
            Other fields{' '}
            <InfoIconWithTooltip title="You may need to fill these fields out yourself" />
          </TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {integrations.map((integ) => (
          <TableRow key={integ.name}>
            <TableCell>{integ.label}</TableCell>
            {fields.map((field) => (
              <TableCell key={field.name}>
                <Status value={integ.compatibility.fields[field.name]} />
              </TableCell>
            ))}
            <TableCell>
              <small>
                {integ.compatibility.otherFields?.map((fieldName, i) => (
                  <Fragment key={fieldName}>
                    {i > 0 && <br />}
                    {fieldName}
                  </Fragment>
                ))}
              </small>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default CompatibilityTable
