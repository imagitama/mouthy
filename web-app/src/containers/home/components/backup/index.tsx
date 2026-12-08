import { useState } from "react";
import styled from "@emotion/styled";

import useMouthy, { defaultData } from "@/hooks/useMouthy";

import Button from "@/components/button";
import ErrorBoundary from "@/components/error-boundary";
import FormControls from "@/components/form-controls";
import Heading from "@/components/heading";
import Message from "@/components/message";
import TextInput from "@/components/text-input";
import CopyButton from "@/components/copy-button";
import useEvents from "@/hooks/useEvents";

const DeleteAllButton = () => {
  const [isConfirming, setIsConfirming] = useState(false);
  const [, storeData] = useMouthy();
  const [, , , clearAllEvents] = useEvents();

  const onClickConfirm = () => {
    console.debug(`DeleteAllButton.confirm`);
    storeData(defaultData);
    clearAllEvents();
    setIsConfirming(false);
  };

  return (
    <>
      <Button onClick={() => setIsConfirming(true)}>
        Delete All Local Data
      </Button>
      {isConfirming && (
        <Message>
          Are you sure you want to delete everything? You will lose any saved
          clubs and events.
          <br />
          <br />
          If you want to completely remove everything you must also uninstall
          the browser extension.
          <FormControls>
            <Button onClick={() => onClickConfirm()}>Yes I am sure</Button>
            <Button color="secondary" onClick={() => setIsConfirming(false)}>
              Cancel
            </Button>
          </FormControls>
        </Message>
      )}
    </>
  );
};

const Backup = () => {
  const [data, storeData] = useMouthy();
  const [isConfirming, setIsConfirming] = useState(false);
  const [exportVal, setExportVal] = useState("");
  const [importVal, setImportVal] = useState("");

  const onClickExport = () => {
    const json = JSON.stringify(data, null, "  ");
    console.debug(`Backup.export`, json);
    setExportVal(json);
  };

  const onClickConfirm = () => {
    console.debug(`Backup.confirm`);
    const newData = JSON.parse(importVal);
    storeData(newData);
    setIsConfirming(false);
  };

  console.debug(`Backup.render`, { exportVal });

  return (
    <ErrorBoundary>
      <Heading variant="h3">Export</Heading>
      <Button color="secondary" onClick={onClickExport}>
        Export
      </Button>
      <TextInput fullWidth value={exportVal} multiline rows={5} />
      <CopyButton text={exportVal} />
      <Heading variant="h3">Import</Heading>
      <TextInput
        fullWidth
        value={importVal}
        onChange={(e) => setImportVal(e.target.value)}
        multiline
        rows={5}
      />
      <Button color="secondary" onClick={() => setIsConfirming(true)}>
        Import
      </Button>
      {isConfirming && (
        <Message>
          Are you sure you want to import? It will replace all of your local
          clubs and events.
          <FormControls>
            <Button onClick={() => onClickConfirm()}>Yes I am sure</Button>
            <Button color="secondary" onClick={() => setIsConfirming(false)}>
              Cancel
            </Button>
          </FormControls>
        </Message>
      )}
      <Heading variant="h3">Delete Data</Heading>
      <DeleteAllButton />
    </ErrorBoundary>
  );
};

export default Backup;
