import React from "react";
import { Box, Typography } from "@mui/material";

const sectionSx = {
  bgcolor: "#fff",
  border: "1px solid #e0e0e0",
  borderRadius: "4px",
  mb: 2,
  overflow: "hidden",
};

export const PurchaseSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => (
  <Box sx={sectionSx}>
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        px: 2,
        py: 1.25,
        borderBottom: "1px solid #e0e0e0",
        bgcolor: "#fafafa",
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Box>
    <Box sx={{ p: 2 }}>{children}</Box>
  </Box>
);

export const fieldSx = { "& .MuiOutlinedInput-root": { bgcolor: "#fff" } };
