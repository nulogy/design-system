import { Box } from "../../Box";
import { Flex } from "../../Flex";
import { Heading1, Heading2, Text } from "../../Type";
import DescriptionList from "../DescriptionList";
import { DescriptionDetails, DescriptionGroup, DescriptionTerm } from "../DescriptionList.parts";
import type { Layout } from "../lib/types";

export default {
  title: "Components/DescriptionList/LongContent",
  component: DescriptionList,
};

const LONG_VALUE = "LOT20251016ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LONG_TERM = "SupplierLotCodeReferenceIdentifierWithoutAnySpaces";

const Groups = () => (
  <>
    <DescriptionGroup>
      <DescriptionTerm>Lot code</DescriptionTerm>
      <DescriptionDetails>{LONG_VALUE}</DescriptionDetails>
    </DescriptionGroup>
    <DescriptionGroup>
      <DescriptionTerm>{LONG_TERM}</DescriptionTerm>
      <DescriptionDetails>Short value</DescriptionDetails>
    </DescriptionGroup>
    <DescriptionGroup>
      <DescriptionTerm>Item</DescriptionTerm>
      <DescriptionDetails>Widget</DescriptionDetails>
    </DescriptionGroup>
  </>
);

const layouts: Layout[] = ["stacked", "inline", "auto"];

export const LongUnbrokenContent = () => (
  <Flex flexDirection="column" gap="x4">
    <Flex flexDirection="column" gap="x1">
      <Heading1 compact>Long unbroken content</Heading1>
      <Text fontSize="sm">
        Terms and details without spaces (e.g. lot codes) wrap within their container instead of overflowing.
      </Text>
    </Flex>
    {layouts.map((layout) => (
      <Box key={layout} width="320px" border="1px dashed" borderColor="grey">
        <Heading2 compact>{layout}</Heading2>
        <DescriptionList layout={layout}>
          <Groups />
        </DescriptionList>
      </Box>
    ))}
    <Box width="720px" border="1px dashed" borderColor="grey">
      <Heading2 compact>auto (above breakpoint)</Heading2>
      <DescriptionList layout="auto">
        <Groups />
      </DescriptionList>
    </Box>
    <Box width="480px" border="1px dashed" borderColor="grey">
      <Heading2 compact>columns=3</Heading2>
      <DescriptionList columns={3}>
        <Groups />
      </DescriptionList>
    </Box>
  </Flex>
);
