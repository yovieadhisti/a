import React from "react";
import { Ajuan } from "../types";
import { MarketingKerjaPage } from "./MarketingKerjaPage";

interface ManajerKerjaPageProps {
  ajuanList: Ajuan[];
  onDetail: (id: string) => void;
  onGedung?: (gid: string) => void;
  onAction?: (id: string, type: string) => void;
  onUpdateLampiran?: (id: string, newLampiran: any) => void;
}

export const ManajerKerjaPage: React.FC<ManajerKerjaPageProps> = (props) => {
  return <MarketingKerjaPage {...props} role="manajer" />;
};
