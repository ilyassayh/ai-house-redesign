import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

import ReactBeforeSliderComponent from "react-before-after-slider-component";
import "react-before-after-slider-component/dist/build.css";

function Aioutputdialoge({
  open,
  onOpenChange,
  originalImageUrl,
  generatedImageUrl,
}) {
  const FIRST_IMAGE = originalImageUrl ? { imageUrl: originalImageUrl } : null;
  const SECOND_IMAGE = generatedImageUrl
    ? { imageUrl: generatedImageUrl }
    : null;

  const canShowSlider = FIRST_IMAGE && SECOND_IMAGE;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Result of your design</AlertDialogTitle>
        </AlertDialogHeader>

        {canShowSlider ? (
          <ReactBeforeSliderComponent
            firstImage={FIRST_IMAGE}
            secondImage={SECOND_IMAGE}
          />
        ) : (
          <p className="text-sm text-muted-foreground">
            Images are loading, please wait...
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogAction asChild>
            <Button
              type="button"
              onClick={() => onOpenChange(false)}
              className="w-full"
            >
              Close
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default Aioutputdialoge;


