import EditIcon from "@mui/icons-material/Edit";
import Grid from "@mui/material/Grid";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { FullRecipeDTO } from "../../types";
import { useAppSelector } from "../../react-redux/hooks";

export default function RecipeSummaryView({
  recipeSummary,
  recipeOwner,
}: {
  recipeSummary?: FullRecipeDTO["recipeSummary"];
  recipeOwner?: FullRecipeDTO["user"];
}) {
  const user = useAppSelector((state) => state.auth.user);
  return (
    <Grid
      container
      spacing={2}
      p={2}
      sx={{
        bgcolor: "rgba(172, 68, 34, 0.55)", // Semi-transparent overlay
      }}
    >
      {/* recipe title */}
      <Grid size={10}>
        <Typography variant="h3" key={recipeSummary?.id}>
          {recipeSummary?.name}
        </Typography>
      </Grid>
      {user?.id != null &&
        recipeOwner?.id != null &&
        String(recipeOwner.id) === String(user.id) && (
          <Grid size={1}>
            <IconButton aria-label="edit">
              <EditIcon />
            </IconButton>
          </Grid>
        )}

      <Grid size={1} />
      {/* recipe description */}
      <Grid size={10}>
        <Typography variant="h6" key={recipeSummary?.id}>
          <i>{recipeSummary?.description}</i>
        </Typography>
      </Grid>
      <Grid size={1} />

      {/* servings */}
      {recipeSummary?.servings && (
        <Grid size={{ xs: 12, sm: 3 }}>
          <Stack>
            <Typography fontWeight="bold">Servings:</Typography>
            <Typography>{recipeSummary?.servings}</Typography>
          </Stack>
        </Grid>
      )}

      {/* Prep time */}
      {recipeSummary?.prepTime && (
        <Grid size={{ xs: 12, sm: 3 }}>
          <Stack>
            <Typography fontWeight="bold">Prep Time:</Typography>
            <Typography>{recipeSummary?.prepTime}</Typography>
          </Stack>
        </Grid>
      )}

      {/* Cook time */}
      {recipeSummary?.cookTime && (
        <Grid size={{ xs: 12, sm: 3 }}>
          <Stack>
            <Typography fontWeight="bold">Cook Time:</Typography>
            <Typography>{recipeSummary?.cookTime}</Typography>
          </Stack>
        </Grid>
      )}

      {/* Bake temp, displayed only if not null */}

      {recipeSummary?.bakeTemp && (
        <Grid size={{ xs: 12, sm: 3 }}>
          <Stack>
            <Typography fontWeight="bold">Bake Temperature:</Typography>
            <Typography>
              {recipeSummary?.bakeTemp} °{recipeSummary?.temp_unit}
            </Typography>
          </Stack>
        </Grid>
      )}
    </Grid>
  );
}
