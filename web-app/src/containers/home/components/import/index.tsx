import CheckboxInput from "@/components/checkbox-input";
import InfoMessage from "@/components/info-message";
import useMouthy from "@/hooks/useMouthy";
import { CustomTheme } from "@/themes";
import styled from "@emotion/styled";

const Root = styled.div`
  text-align: center;

  & button {
    padding: 1rem;
    font-family: "Roboto", "Helvetica", "Arial", sans-serif;
    font-size: 150%;
    margin-right: 0.5rem;
    background: none;
    appearance: none;
    color: #fff;
    border: 1px solid #fff;
    cursor: pointer;
    border-radius: ${({ theme }: { theme?: CustomTheme }) =>
      theme!.shape.borderRadius}px;
  }
`;

const Import = () => {
  const [data, storeData] = useMouthy();
  return (
    <Root>
      <CheckboxInput
        label="Enable Extension"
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
      <InfoMessage>
        If there are no buttons shown above ensure you have the latest extension
        installed. If they still do not show, please report the issue ASAP.
      </InfoMessage>
    </Root>
  );
};

export default Import;
