const makePart = (id, name, type, position, scale, color) => ({
  id, name, type, position, scale, color
});

export function buildStarterExperience(prompt, genre = "obby") {
  const seed = Date.now().toString(36);
  const objects = [
    makePart(seed + "-base", "Baseplate", "Box", [0, -0.6, 0], [32, 0.4, 32], "#9aa6b2"),
    makePart(seed + "-spawn", "SpawnPlatform", "Cylinder", [0, 0, 10], [5, 0.35, 5], "#4f9d78")
  ];

  if (genre === "simulator") {
    objects.push(
      makePart(seed + "-hub", "MainHub", "Box", [0, 0.2, 0], [10, 0.5, 10], "#6d8cff"),
      makePart(seed + "-shop", "ShopBuilding", "Box", [-7, 2, -5], [4, 4, 4], "#e5b65c"),
      makePart(seed + "-pet", "PetDisplay", "Sphere", [7, 1, -5], [2, 2, 2], "#bd8be8"),
      makePart(seed + "-leaderboard", "Leaderboard", "Box", [0, 2, -9], [7, 3, 0.35], "#43556b")
    );
  } else if (genre === "tycoon") {
    objects.push(
      makePart(seed + "-plot", "TycoonPlot", "Box", [0, 0.1, 0], [14, 0.3, 14], "#6eaa70"),
      makePart(seed + "-factory", "StarterFactory", "Box", [0, 2, 0], [5, 4, 5], "#7893b5"),
      makePart(seed + "-button", "PurchaseButton", "Cylinder", [5, 0.5, 4], [1.2, 0.4, 1.2], "#e7c34f"),
      makePart(seed + "-dropper", "DropperDisplay", "Box", [-5, 1, -4], [2, 2, 2], "#d58b65")
    );
  } else {
    for (let i = 0; i < 8; i++) {
      const x = (i % 2 === 0 ? -1 : 1) * (3 + Math.floor(i / 2) * 2);
      const z = 6 - i * 3;
      objects.push(makePart(seed + "-platform-" + i, "ObstaclePlatform" + (i + 1), "Box", [x, 0.8 + (i % 3) * 0.45, z], [3, 0.5, 2.5], i % 2 ? "#e7a15c" : "#6d8cff"));
    }
    objects.push(makePart(seed + "-finish", "FinishPlatform", "Box", [0, 2, -20], [6, 0.6, 5], "#54ad83"));
  }

  const title = (prompt || "My First Experience").trim().slice(0, 70);
  const script = genre === "obby"
    ? `-- ${title}: starter script draft
-- Place this Script in ServerScriptService in a Roblox-compatible project.
local Players = game:GetService("Players")

local function onCharacterAdded(character)
    local humanoid = character:WaitForChild("Humanoid")
    humanoid.Died:Connect(function()
        -- Add checkpoint respawn logic after checkpoints are configured.
    end)
end

Players.PlayerAdded:Connect(function(player)
    player.CharacterAdded:Connect(onCharacterAdded)
end)

-- TODO: Add checkpoint parts and server-side validation.
`
    : genre === "simulator"
    ? `-- ${title}: simulator starter script draft
-- Place this Script in ServerScriptService in a Roblox-compatible project.
local Players = game:GetService("Players")

Players.PlayerAdded:Connect(function(player)
    local leaderstats = Instance.new("Folder")
    leaderstats.Name = "leaderstats"
    leaderstats.Parent = player

    local coins = Instance.new("IntValue")
    coins.Name = "Coins"
    coins.Value = 0
    coins.Parent = leaderstats
end)

-- TODO: Add server-validated collection, shop and saving systems.
`
    : `-- ${title}: tycoon starter script draft
-- Place this Script in ServerScriptService in a Roblox-compatible project.
local Players = game:GetService("Players")

-- TODO: Assign plots on the server, validate purchases,
-- and save each player's unlocks using DataStoreService.
Players.PlayerAdded:Connect(function(player)
    print("Tycoon session started for " .. player.Name)
end)
`;

  return { name: title || "My First Experience", objects, script };
}
