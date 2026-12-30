import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Stepper from "@mui/material/Stepper";
import Step from "@mui/material/Step";
import StepLabel from "@mui/material/StepLabel";
import Typography from "@mui/material/Typography";

import { useForm, FormProvider, type FieldPath } from "react-hook-form";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import type { RootState } from "../react-redux/store";
import { useAppSelector } from "../react-redux/hooks";
import { clearDraftRecipe } from "../react-redux/slices/draftRecipeSlice";
import type { NewRecipeDTO } from "../types";
import recipeService from "../api/recipeApi";
import RecipeSummaryForm from "../components/RecipeAdd/RecipeSummaryForm";
import TagsForm from "../components/RecipeAdd/TagsForm";
import RecipeSectionsForm from "../components/RecipeAdd/RecipeSectionsForm";
import InstructionsList from "../components/RecipeAdd/InstructionsInputList";
import IngredientsList from "../components/RecipeAdd/IngredientsInputList";
import ReviewForm from "../components/RecipeAdd/ReviewForm";
import IngredientsWPanel from "../components/RecipeAdd/IngredientsWPanel";
import Loading from "../components/Loading";
import useDocumentTitle from "../hooks/useDocumentTitle";

interface Step {
  label: string;
  component: React.ReactNode;
  fields: FieldPath<NewRecipeDTO>[];
}

export default function AddRecipePage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [showSectionsPage, setShowSectionsPage] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const draftRecipe = useSelector((state: RootState) => state.draftRecipe.data);
  const [ingredientPrefill, setIngredientPrefill] = useState<string[] | null>(
    null
  );
  const user = useAppSelector((state: RootState) => state.auth.user);
  const { trigger } = useForm();

  // set dynamic document title
  useDocumentTitle("Add Recipe");

  // set form methods and default values
  const methods = useForm<NewRecipeDTO>({
    mode: "all",
    shouldUnregister: false,
    defaultValues: {
      userId: user?.id,
      recipeSummary: {
        name: draftRecipe?.recipeSummary.name || "",
        servings: draftRecipe?.recipeSummary.servings || null,
        description: draftRecipe?.recipeSummary.description || null,
        cookTime: draftRecipe?.recipeSummary.cookTime || null,
        prepTime: draftRecipe?.recipeSummary.prepTime || null,
        bakeTemp: draftRecipe?.recipeSummary.bakeTemp || null,
        temp_unit: draftRecipe?.recipeSummary.temp_unit || null,
      },
      recipeSections: [],
      ingredients: [],
      instructions: draftRecipe?.instructions || [],
      recipeTags: {
        meal: draftRecipe?.recipeTags.meal || null,
        recipe_type: draftRecipe?.recipeTags.recipe_type || "Main",
        cuisine: draftRecipe?.recipeTags.cuisine || null,
        dietary: draftRecipe?.recipeTags.dietary || [],
      },
    },
  });

  // set steps components and validated fields for the add recipe form
  const steps: Step[] = [
    {
      label: "Recipe Summary",
      component: (
        <RecipeSummaryForm
          hasSections={showSectionsPage}
          setHasSections={setShowSectionsPage}
        />
      ),
      fields: ["recipeSummary.name"] satisfies FieldPath<NewRecipeDTO>[],
    },
    {
      label: "Tags",
      component: <TagsForm />,
      fields: ["recipeTags.recipe_type"] satisfies FieldPath<NewRecipeDTO>[],
    },
    ...(showSectionsPage
      ? [
          {
            label: "Sections",
            component: <RecipeSectionsForm />,
            fields: ["recipeSections"] satisfies FieldPath<NewRecipeDTO>[],
          },
        ]
      : []),
    {
      label: "Ingredients",
      component: ingredientPrefill ? (
        <IngredientsWPanel rawIngredients={ingredientPrefill} />
      ) : (
        <IngredientsList />
      ),
      fields: ["ingredients"] satisfies FieldPath<NewRecipeDTO>[],
    },
    {
      label: "Instructions",
      component: <InstructionsList />,
      fields: ["instructions"] satisfies FieldPath<NewRecipeDTO>[],
    },
    {
      label: "Review",
      component: loading ? <Loading /> : <ReviewForm />,
      fields: [] satisfies FieldPath<NewRecipeDTO>[],
    },
  ]; // add notes page

  // create the ingredient prefill list if a draft recipe exists, i.e., if the web scraper was used
  useEffect(() => {
    if (draftRecipe) {
      const ingredientPrefillList: string[] = [];
      draftRecipe?.ingredientsString.forEach((element) => {
        if (element.includes("\n")) {
          const elements = element.split("\n");
          elements.forEach((element) => {
            ingredientPrefillList.push(element);
          });
        } else {
          ingredientPrefillList?.push(element);
        }
      });
      setIngredientPrefill(ingredientPrefillList);
    }
  }, [draftRecipe]);

  // trigger form validation on each page
  useEffect(() => {
    trigger();
  }, [trigger]);

  // handle navigation forward in the form
  const handleNext = async () => {
    const isValid = await handlePageValid();
    if (isValid) {
      setCurrentStep((prev) => (prev = prev + 1));
    }
  };

  // handle navigation backward in the form
  const handleBack = () => {
    setCurrentStep((prev) => (prev = prev - 1));
  };

  // handle form submission
  const handleSubmitForm = async (data: NewRecipeDTO) => {
    const isValid = await handlePageValid();
    if (isValid && currentStep == steps.length - 1) {
      const sendData = JSON.stringify(data);
      try {
        // set page to loading
        setLoading(true);
        const response = await recipeService.postRecipeManual(sendData);
        const savedRecipe = response.data;
        console.log("Recipe saved: ", savedRecipe);
      } catch (err) {
        console.error(err);
      }
      console.log("submit");
      if (draftRecipe) dispatch(clearDraftRecipe());
      navigate("/confirmed");
    }

    setTimeout(() => {
      setLoading(false);
    }, 2000);
  };

  // handle canceling the form
  const handleCancelForm = () => {
    if (draftRecipe) dispatch(clearDraftRecipe());
    navigate("/add-input");
  };

  const handleStepClick = async (targetStep: number) => {
    // Allow jumping backward freely
    if (targetStep < currentStep) {
      setCurrentStep(targetStep);
      return;
    }
    // Validate current step before jumping forward
    const isValid = await handlePageValid();
    if (isValid) {
      setCurrentStep(targetStep);
    }
  };

  // handle page validation
  const handlePageValid = async () => {
    let fieldsToValidate: FieldPath<NewRecipeDTO>[] = [];
    fieldsToValidate = steps[currentStep]?.fields;
    if (!fieldsToValidate?.length) return true;

    const isValid = await methods.trigger(fieldsToValidate);
    return isValid;
  };

  // Lazy-load current page component
  const renderCurrentPage = () =>
    steps[currentStep].component ?? <Typography>Unknown Step</Typography>;

  // set form state
  const { formState } = methods;

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center", // Centers horizontally
        width: "100%", // Ensures the container takes full viewport width
        p: 2,
      }}
    >
      <FormProvider {...methods}>
        <Box display="flex" flexDirection="column" gap={3}>
          <Typography variant="h4">Add Recipe</Typography>
          <Paper
            elevation={3}
            sx={{
              p: 3,
              width: "80vw",
            }}
          >
            <Box>
              {/* Navigation Panel (Top Stepper) */}
              <Stepper activeStep={currentStep} alternativeLabel sx={{ mb: 4 }}>
                {steps.map((step, index) => (
                  <Step key={step.label} completed={index < currentStep}>
                    <StepLabel 
                      onClick={() => handleStepClick(index)} 
                      sx={{ cursor: 'pointer' }}
                    >
                      {step.label}
                    </StepLabel>
                  </Step>
                ))}
              </Stepper>

              {renderCurrentPage()}

              <Stack spacing={4} direction="row" sx={{ paddingTop: 2 }}>
                <Button
                  id="cancel-button"
                  type="button"
                  onClick={handleCancelForm}
                  variant="outlined"
                  color="error"
                >
                  Cancel
                </Button>

                <Box
                  display="flex"
                  justifyContent="flex-end"
                  sx={{ width: "100%" }}
                >
                  {currentStep > 0 && (
                    <Button
                      id="back-button"
                      type="button"
                      onClick={handleBack}
                      variant="outlined"
                    >
                      Back
                    </Button>
                  )}
                  {currentStep < steps.length - 1 ? (
                    <Button
                      id="next-button"
                      type="button"
                      disabled={!formState.isValid}
                      onClick={handleNext}
                      variant="contained"
                      sx={{ marginLeft: "auto" }}
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      id="submit-button"
                      type="submit"
                      onClick={methods.handleSubmit(handleSubmitForm)}
                      variant="contained"
                      sx={{ marginLeft: "auto" }}
                    >
                      Submit Recipe
                    </Button>
                  )}
                </Box>
              </Stack>
            </Box>
          </Paper>
        </Box>
      </FormProvider>
    </Box>
  );
}
