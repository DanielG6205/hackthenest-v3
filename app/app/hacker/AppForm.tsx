"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { HackerApp } from "@prisma/client";
import { useForm } from "react-hook-form";
import countries from "utils/countries";
import ApplicationDropdown from "../ApplicationDropdown";
import ApplicationInput from "../ApplicationInput";
import { hackerSchema } from "../schemas";
import useApplication from "../useApplication";

interface Props {
  year: number;
  app?: HackerApp;
}

const AppForm = ({ app, year }: Props) => {
  const schema = hackerSchema(year);
  const form = useForm<HackerApp>({
    defaultValues: app,
    resolver: zodResolver(schema),
    shouldFocusError: false,
  });
  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
    control,
    setFocus,
  } = form;
  const { error, onSubmit } = useApplication("hacker", year, form);

  // set focus to top-most error field on submission
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      const firstError = Object.keys(errors)[0] as keyof HackerApp;
      setFocus(firstError);
    }
  }, [errors, setFocus]);

  return (
    <form
      className="-mx-8 rounded-3xl bg-blue-mid/20 p-8 text-lg"
      onSubmit={handleSubmit(onSubmit)}
    >
      <div className="flex flex-col gap-12">
        <div className="flex flex-col gap-12 sm:flex-row">
          <ApplicationInput
            fieldName="first name"
            name="firstName"
            placeholder="Bumble"
            register={register}
            error={errors.firstName}
          />
          <ApplicationInput
            fieldName="last name"
            name="lastName"
            placeholder="Bee"
            register={register}
            error={errors.lastName}
          />
        </div>
        <ApplicationInput
          fieldName="phone"
          name="phone"
          placeholder="1234567890"
          maxLength={10}
          register={register}
          error={errors.phone}
        />
        <ApplicationInput
          fieldName="school"
          name="school"
          placeholder="Barry Benson High School"
          register={register}
          error={errors.school}
        />
        <ApplicationDropdown
          fieldName="age"
          name="age"
          options={[
            { value: 13, label: "13" },
            { value: 14, label: "14" },
            { value: 15, label: "15" },
            { value: 16, label: "16" },
            { value: 17, label: "17" },
            { value: 18, label: "18" },
          ]}
          control={control}
          error={errors.age}
        />
        <ApplicationDropdown
          fieldName="year of graduation"
          name="yog"
          options={Array.from({ length: 4 }, (_, i) => ({
            value: year + i,
            label: String(year + i),
          }))}
          control={control}
          error={errors.yog}
        />
        <ApplicationDropdown
          fieldName="country of residence"
          name="country"
          options={countries}
          control={control}
          error={errors.country}
        />
        <ApplicationDropdown
          fieldName="dietary restrictions"
          name="diet"
          options={[
            { value: "None", label: "None" },
            { value: "vegan", label: "Vegan" },
            { value: "vegetarian", label: "Vegetarian" },
            { value: "kosher", label: "Kosher" },
            { value: "halal", label: "Halal" },
            { value: "glutenFree", label: "Gluten-free" },
            { value: "dairyFree", label: "Dairy-free" },
            { value: "nutAllergy", label: "Nut Allergy" },
            { value: "other", label: "Other" },
          ]}
          control={control}
          error={errors.diet}
        />
        <ApplicationDropdown
          fieldName="shirt size"
          name="shirt"
          options={[
            { value: "XS", label: "XS" },
            { value: "SM", label: "SM" },
            { value: "MD", label: "MD" },
            { value: "LG", label: "LG" },
            { value: "XL", label: "XL" },
          ]}
          control={control}
          error={errors.shirt}
        />
        <ApplicationDropdown
          fieldName="how many hackathons have you been to?"
          name="experience"
          options={[
            { value: 0, label: "This is my first one :D" },
            { value: 1, label: "1" },
            { value: 2, label: "2" },
            { value: 3, label: "3" },
            { value: 4, label: "4+" },
          ]}
          control={control}
          error={errors.experience}
        />
        <ApplicationDropdown
          fieldName="how did you hear about us?"
          name="outreach"
          options={[
            { value: "friendFamily", label: "Friend/Family" },
            { value: "flyer", label: "Flyer" },
            { value: "instagram", label: "Instagram" },
            { value: "facebook", label: "Facebook" },
            { value: "twitter", label: "Twitter" },
            { value: "linkedin", label: "LinkedIn" },
            { value: "internetSearch", label: "Internet Search" },
            { value: "mlh", label: "MLH" },
            { value: "hackClub", label: "Hack Club" },
            { value: "other", label: "Other" },
          ]}
          control={control}
          error={errors.outreach}
        />
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 leading-none">
            <input
              className="h-4 w-4 cursor-pointer appearance-none rounded-sm bg-white checked:bg-blue-light"
              type="checkbox"
              {...register("conduct")}
            />
            <span className="w-full">
              I have read and agree to the{" "}
              <a
                className="underline"
                href="https://static.mlh.io/docs/mlh-code-of-conduct.pdf"
                target="_blank"
                rel="noreferrer"
              >
                MLH Code of Conduct
              </a>{" "}
              {errors.conduct && <span className="text-red">*</span>}
            </span>
          </div>
          <div className="flex w-full gap-4 leading-none">
            <input
              className="h-4 w-4 cursor-pointer appearance-none rounded-sm bg-white checked:bg-blue-light"
              type="checkbox"
              {...register("privacy")}
            />
            <span className="w-full">
              I authorize you to share my application/registration information
              with Major League Hacking for event administration, ranking, and
              MLH administration in-line with the MLH Privacy Policy. I further
              agree to the terms of both the{" "}
              <a
                className="underline"
                href="https://github.com/MLH/mlh-policies/blob/main/contest-terms.md"
                target="_blank"
                aria-label="MLH Contest Terms and Conditions"
                rel="noreferrer"
              >
                MLH Contest Terms and Conditions
              </a>{" "}
              and the{" "}
              <a
                className="underline"
                href="https://mlh.io/privacy"
                target="_blank"
                aria-label="MLH Privacy Policy"
                rel="noreferrer"
              >
                MLH Privacy Policy
              </a>{" "}
              {errors.privacy && <span className="text-red">*</span>}
            </span>
          </div>
        </div>
        {error && <p role="alert">{error}</p>}
        <button
          disabled={isSubmitting}
          className="gradient-bg mx-auto h-fit w-full self-end rounded-md bg-white px-6 py-4 text-center text-lg font-medium text-black"
        >
          Submit
        </button>
      </div>
    </form>
  );
};

export default AppForm;
