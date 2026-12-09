import DownloadIcon from '@mui/icons-material/Download'
import Button from '@/components/button'

const DownloadExtensionButton = ({
  url,
  name,
}: {
  url: string
  name: string
}) => (
  <Button size="large" icon={<DownloadIcon />} url={url} openInNewTab>
    Install {name} Extension
  </Button>
)

export default DownloadExtensionButton
