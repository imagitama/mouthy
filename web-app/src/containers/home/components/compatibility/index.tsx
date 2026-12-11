import styled from '@emotion/styled'

import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CloseIcon from '@mui/icons-material/Close'

import Table from '@/components/responsive-table'
import TableBody from '@mui/material/TableBody'
import { TableCell } from '@/components/responsive-table'
import { TableHead } from '@/components/responsive-table'
import { TableRow } from '@/components/responsive-table'
import editableFields from '@/editable-fields/events'
import integrations, { CompatibilityValue } from '@/integrations'
import { EventFields } from '@/modules/events'
import StatusText from '@/components/status-text'

const StyledStatus = styled.div`
  max-width: 200px;
`
const Label = styled.div`
  white-space: normal;
  font-size: 75%;
`

const Status = ({
  name,
  value,
}: {
  name: keyof EventFields
  value: CompatibilityValue
}) => {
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
        </TableRow>
      </TableHead>
      <TableBody>
        {integrations.map((integ) => (
          <TableRow>
            <TableCell>{integ.label}</TableCell>
            {fields.map((field) => (
              <TableCell key={field.name}>
                <Status
                  name={field.name}
                  value={integ.compatibility.fields[field.name]}
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

export default CompatibilityTable
