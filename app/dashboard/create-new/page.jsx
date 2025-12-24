"use client";

import React, { useState, useContext } from "react";
import axios from "axios";

import ImageSelection from "./_components/ImageSelection";
import RoomType from "./_components/RoomType";
import DesignType from "./_components/DesignType";
import AdditionalReq from "./_components/AdditionalReq";
import { Button } from "@/components/ui/button";
import { UserDetailContext } from "@/app/_context/UserDetailContext";
import CustomLoading from "./_components/CustomLoading";
import Aioutputdialoge from "../_components/Aioutputdialoge";
import Link from "next/link";

import { createClient } from "@supabase/supabase-js";

// Supabase client (client component -> NEXT_PUBLIC env vars)
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

function CreateNew() {
  const [formData, setFormData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [openOutputDialog, setOpenOutputDialog] = useState(false);
  const [originalImageUrl, setOriginalImageUrl] = useState(null);
  const [generatedImageUrl, setGeneratedImageUrl] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const { userDetail } = useContext(UserDetailContext);

  // Handle all inputs from child components
  const onHandleInputChange = (value, fieldName) => {
    setFormData((prev) => {
      const updated = { ...prev, [fieldName]: value };
      console.log("Updated formData:", updated);
      return updated;
    });
  };

  // Save Raw File Image to Supabase
  const SaveRawImageToSupabase = async () => {
    if (!formData?.image) {
      throw new Error("No image selected");
    }

    const BUCKET_NAME = "room-redesign"; // make sure this bucket exists in Supabase Storage
    const fileName = `${Date.now()}_raw.${
      (formData.image?.name || "png").split(".").pop()
    }`;
    const filePath = `room-redesign/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, formData.image, {
        upsert: true,
        contentType: formData.image?.type || "image/png",
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      throw uploadError;
    }

    // If bucket is PUBLIC
    const { data: publicData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(filePath);

    const publicUrl = publicData?.publicUrl;
    console.log("Uploaded image URL:", publicUrl);

    // Keep original image URL for the before/after slider
    setOriginalImageUrl(publicUrl);

    return publicUrl;
  };

  // Generate AI Image
  const GenerateAiImage = async () => {
    // Reset previous errors
    setApiError("");

    const errors = {};
    if (!formData?.image) {
      errors.image = "Please upload a photo of your room.";
    }
    if (!formData?.roomType) {
      errors.roomType = "Please select the type of room.";
    }
    if (!formData?.designType) {
      errors.designType = "Please choose a design style.";
    }
    if (!userDetail?.email) {
      errors.user = "You must be logged in to generate a design.";
    }
    if ((userDetail?.credits ?? 0) <= 0) {
      errors.credits =
        "You do not have enough credits. Please get more credits to continue.";
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});

    try {
      setIsLoading(true);
      // Upload first
      const rawImageUrl = await SaveRawImageToSupabase();

      // Send to API
      const payload = {
        ...formData,
        rawImageUrl,
        userEmail: userDetail?.email,
        additionalReq: formData.additionalRequirement,
      };

      const result = await axios.post("/api/redesign-room", payload);
      console.log(result.data);

      const data = result?.data?.data;
      const generatedUrl =
        data?.generatedImageStoredUrl || data?.generatedImageUrl || null;

      if (generatedUrl) {
        setGeneratedImageUrl(generatedUrl);
        setOpenOutputDialog(true);
      }
    } catch (err) {
      console.error("GenerateAiImage error:", err?.response?.data || err);
      setApiError(
        err?.response?.data?.error ||
          "Something went wrong while generating your design. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-10">
      {isLoading && <CustomLoading message="Generating your design..." />}
      <h2 className="font-bold text-4xl text-primary text-center">
        Try a new design here
      </h2>
      <p className="text-center mt-2 text-muted-foreground">
        Create a new design for your room
      </p>

      {/* Credits / status */}
      <div className="mt-4 flex flex-col items-center gap-1 text-sm">
        <p className="text-muted-foreground">
          You currently have{" "}
          <span className="font-semibold">
            {userDetail?.credits ?? 0} credit
            {(userDetail?.credits ?? 0) === 1 ? "" : "s"}
          </span>
          . Generating a design uses <span className="font-semibold">1</span>{" "}
          credit.
        </p>
        {(userDetail?.credits ?? 0) <= 0 && (
          <p className="text-red-500">
            You don&apos;t have enough credits.{" "}
            <Link
              href="/dashboard/credits"
              className="underline font-medium text-red-500"
            >
              Get more credits
            </Link>
            .
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 mt-10 gap-10">
        {/* Image Selection */}
        <ImageSelection
          selectedImage={(value) => onHandleInputChange(value, "image")}
        />
        {validationErrors.image && (
          <p className="mt-1 text-xs text-red-500">{validationErrors.image}</p>
        )}

        {/* Form Input Section */}
        <div className="space-y-6">
          {/* Room Type */}
          <RoomType
            selectedRoomType={(value) => onHandleInputChange(value, "roomType")}
          />
          {validationErrors.roomType && (
            <p className="mt-1 text-xs text-red-500">
              {validationErrors.roomType}
            </p>
          )}

          {/* Design Type */}
          <DesignType
            selectDesignType={(value) =>
              onHandleInputChange(value, "designType")
            }
          />
          {validationErrors.designType && (
            <p className="mt-1 text-xs text-red-500">
              {validationErrors.designType}
            </p>
          )}

          {/* Additional Requirement */}
          <AdditionalReq
            additionalRequirementInput={(value) =>
              onHandleInputChange(value, "additionalRequirement")
            }
          />

          {/* Button To Generate Image */}
          <Button
            className="w-full mt-5"
            onClick={GenerateAiImage}
            disabled={
              isLoading || (userDetail?.credits ?? 0) <= 0 || !userDetail?.email
            }
          >
            {isLoading ? "Generating..." : "Generate"}
          </Button>

          <p className="text-sm text-gray-400 mt-2">
            NOTE: 1 Credit will be used
          </p>

          {validationErrors.credits && (
            <p className="text-xs text-red-500 mt-1">
              {validationErrors.credits}
            </p>
          )}
          {validationErrors.user && (
            <p className="text-xs text-red-500 mt-1">
              {validationErrors.user}
            </p>
          )}
          {apiError && (
            <p className="text-xs text-red-500 mt-2">{apiError}</p>
          )}
        </div>
      </div>

      {/* AI output dialog - controlled by openOutputDialog state */}
      <Aioutputdialoge
        open={openOutputDialog}
        onOpenChange={setOpenOutputDialog}
        originalImageUrl={originalImageUrl}
        generatedImageUrl={generatedImageUrl}
      />
    </div>
  );
}

export default CreateNew;
