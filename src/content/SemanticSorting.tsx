import SEMANTIC_SORTING_RULES from "../assets/download/north-star-rules.pdf";
import SEMANTIC_SORTING_SELL_SHEET_PDF from "../assets/download/north-star-sell-sheet.pdf";
import SEMANTIC_SORTING_SELL_SHEET_IMAGE from "../assets/img/semantic-sorting/north-star-sell-sheet.png";
import { PitchVideo } from "../project/PitchVideo";
import {
  Platform,
  type ProjectDefinition,
  ProjectType,
} from "../project/project";
import { SellSheet } from "../project/SellSheet";

export const PROJECT_SEMANTIC_SORTING: ProjectDefinition = {
  name: "North Star",
  slug: "semantic-sorting",
  visible: true,
  type: ProjectType.BOARD_GAME,
  year: 2026,
  description: (
    <>
      North Star is a co-operative word guessing party game. One player knows a
      secret word and must clue the other players by carefully arranging their
      guesses, bringing them closer and closer to the correct answer over the
      course of the game.
    </>
  ),
  platforms: [Platform.BOARD_GAME],
  minPlayers: 2,
  playtime: 20,
  minAge: 8,
  details: (
    <div>
      <h2>Pitch Video</h2>
      <PitchVideo videoUrl="https://www.youtube.com/embed/1dWFYuKtLsc" />
      <h2>Sell Sheet</h2>
      <SellSheet
        projectName="North Star"
        sellSheetPdf={SEMANTIC_SORTING_SELL_SHEET_PDF}
        sellSheetImage={SEMANTIC_SORTING_SELL_SHEET_IMAGE}
      />
      <h2 style={{ marginBottom: 0 }}>Resources</h2>
    </div>
  ),
  showYearInProjectDetails: false,
  showPlatformsInProjectDetails: false,
  showScreenshotsInProjectDetails: false,
  additionalLinks: [
    {
      url: SEMANTIC_SORTING_RULES,
      description: "Rulebook",
    },
  ],
};
