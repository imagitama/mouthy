import CheckboxInput from '@/components/checkbox-input'
import InfoMessage from '@/components/info-message'
import useMouthy from '@/hooks/useMouthy'
import { CustomTheme } from '@/themes'
import styled from '@emotion/styled'

const Root = styled.div`
  text-align: center;

  & button {
    padding: 0.5rem;
    font-family: 'Roboto', 'Helvetica', 'Arial', sans-serif;
    font-size: 100%;
    margin-left: 0.5rem;
    background: none;
    appearance: none;
    color: #fff;
    border: 1px solid rgba(255, 255, 255, 0.25);
    cursor: pointer;
    border-radius: ${({ theme }: { theme?: CustomTheme }) =>
      theme!.shape.borderRadius}px;
  }
`

const Import = () => {
  const [data, storeData] = useMouthy()
  return (
    <>
      <Root>
        <CheckboxInput
          label="Enable pre-fill"
          value={data.enabled}
          onChange={(newVal) =>
            storeData({
              ...data,
              enabled: newVal,
            })
          }
        />
        <br />
        <br />
        <div id="extension-buttons" />
        <br />
      </Root>
      <InfoMessage title="No buttons visible?">
        Ensure:
        <br />
        you have the extension installed and up to date,
        <br />
        you have clubs defined,
        <br />
        you have clicked the "Add Event" button above.
        <br />
        <br />
        If you want to re-use an old event, click the "Use This Event" button to
        fill in the form then click "Add Event".
      </InfoMessage>
    </>
  )
}

export default Import
