'use client';

import * as React from 'react';
import { FileCheck2, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

/**
 * Side-by-Side Document & OCR Split-Pane Workbench
 * Used on EN-06 (OCR Submission Review), RG-09 (Application Review), CP-08 (Payment Evidence),
 * AS-05 (Audited Account Review), and MB-06 (Membership KYC Assessment).
 */
export function SideBySideDocumentWorkbench({
  documentTitle,
  documentTypeLabel = 'Scanned PDF / OCR Source',
  ocrConfidencePercent,
  documentPreview,
  formPane,
}: {
  documentTitle: string;
  documentTypeLabel?: string;
  ocrConfidencePercent?: number;
  documentPreview: React.ReactNode;
  formPane: React.ReactNode;
}) {
  const [zoom, setZoom] = React.useState(100);

  return (
    <div>
      {/* Mobile / Tablet Tabbed View */}
      <div className="lg:hidden">
        <Tabs defaultValue="form">
          <TabsList className="w-full">
            <TabsTrigger value="form" className="flex-1">
              Extracted Data & Review
            </TabsTrigger>
            <TabsTrigger value="doc" className="flex-1">
              Original Document
            </TabsTrigger>
          </TabsList>
          <TabsContent value="form">{formPane}</TabsContent>
          <TabsContent value="doc">
            <Card className="p-4">{documentPreview}</Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Desktop 50/50 Split Workbench */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:gap-5">
        <Card className="col-span-5 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-card-subtle px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileCheck2 className="h-4 w-4 text-primary" />
              <div>
                <h4 className="text-xs font-semibold text-foreground">
                  {documentTitle}
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  {documentTypeLabel}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {typeof ocrConfidencePercent === 'number' && (
                <Badge
                  variant={ocrConfidencePercent >= 90 ? 'success' : 'warning'}
                  className="font-tabular"
                >
                  OCR {ocrConfidencePercent}%
                </Badge>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setZoom((z) => Math.max(75, z - 15))}
                title="Zoom Out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="font-tabular text-xs text-muted-foreground">
                {zoom}%
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setZoom((z) => Math.min(145, z + 15))}
                title="Zoom In"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => setZoom(100)}
                title="Reset Zoom"
              >
                <RotateCw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div
            className="flex-1 overflow-auto bg-muted/40 p-4"
            style={{ fontSize: `${zoom}%` }}
          >
            {documentPreview}
          </div>
        </Card>

        <div className="col-span-7">{formPane}</div>
      </div>
    </div>
  );
}
