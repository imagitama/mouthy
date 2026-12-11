import { EventSettings } from '@/modules/events'
import CheckboxInput from '../checkbox-input'
import HintText from '../hint-text'
import Select from '../select'
import TimezoneSelect from '../timezone-select'

const EventSettingsEditor = ({
  value,
  onChange,
}: {
  value: EventSettings | null
  onChange: (newVal: EventSettings | null) => void
}) => {
  const onFieldChange = (field: keyof EventSettings, newVal: any) =>
    onChange(
      value
        ? { ...value, [field]: newVal }
        : ({
            [field]: newVal,
          } as EventSettings)
    )
  return (
    <>
      <CheckboxInput
        label="Append performances to description"
        value={value?.appendPerformancesToDescription === true}
        onChange={(newVal) =>
          onFieldChange('appendPerformancesToDescription', newVal)
        }
      />
      <HintText>
        If a platform does not support performances (like VRChat) we can append
        a list of performances into the event description.
      </HintText>
      <div>
        <p>When performances are added to description use this timezone:</p>
        <TimezoneSelect
          value={value?.timezone}
          onChange={(tz) => onFieldChange('timezone', tz)}
        />
        <br />
        <HintText>
          If no timezone is selected no times will be shown next to
          performances.
        </HintText>
      </div>
    </>
  )
}

export default EventSettingsEditor
