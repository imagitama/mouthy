import DownloadIcon from '@mui/icons-material/Download'
import Button, { ButtonProps } from '@/components/button'

const DownloadExtensionButton = ({
  url,
  name,
  ...buttonProps
}: {
  url: string
  name: string
} & ButtonProps) => (
  <Button
    size="large"
    icon={<DownloadIcon />}
    url={url}
    openInNewTab
    {...buttonProps}>
    Install {name} Extension
  </Button>
)

export default DownloadExtensionButton
