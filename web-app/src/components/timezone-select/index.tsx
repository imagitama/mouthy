import { useMemo, useState, MouseEvent } from 'react'
import InputAdornment from '@mui/material/InputAdornment'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Popover from '@mui/material/Popover'
import TextField from '@mui/material/TextField'
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown'
import SearchIcon from '@mui/icons-material/Search'
import { buildTimezoneOptions } from '@/timezones'
import Button from '../button'

interface Props {
  value?: string
  onChange: (tz: string) => void
  date?: Date
}

const TimezoneSelect = ({ value, onChange, date }: Props) => {
  const options = useMemo(() => buildTimezoneOptions(date), [date])
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null)
  const [query, setQuery] = useState('')

  const selected = options.find((o) => o.value === value)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.label.toLowerCase().includes(q))
  }, [options, query])

  const open = (e: any) => setAnchorEl(e.currentTarget)
  const close = () => {
    setAnchorEl(null)
    setQuery('')
  }

  return (
    <>
      <Button
        onClick={open}
        icon={<ArrowDropDownIcon />}
        iconSide="right"
        color="secondary">
        {selected?.label ?? 'Select timezone'}
      </Button>

      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 320 } } }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          placeholder="Search e.g. GMT+8 or Perth"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.stopPropagation()}
          sx={{ p: 1 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />

        <MenuList dense sx={{ maxHeight: 300, overflow: 'auto' }}>
          {filtered.length === 0 && (
            <MenuItem disabled>
              <ListItemText primary="No matches" />
            </MenuItem>
          )}
          {filtered.map((o) => (
            <MenuItem
              key={o.value}
              selected={o.value === value}
              onClick={() => {
                onChange(o.value)
                close()
              }}>
              <ListItemText primary={o.label} />
            </MenuItem>
          ))}
        </MenuList>
      </Popover>
    </>
  )
}

export default TimezoneSelect
