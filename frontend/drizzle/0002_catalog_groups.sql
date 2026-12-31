CREATE TABLE "catalog_groups" (
	"id" uuid PRIMARY KEY NOT NULL,
	"content" jsonb NOT NULL,
	"visible" boolean DEFAULT false NOT NULL,
	"version" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
INSERT INTO "catalog_groups" ("id", "content", "visible")
VALUES (
  '7fee8ebb-90df-4b7c-a1c7-3b9f2579af96',
  $group$
  {
    "name": "Велорія",
    "description": "Фентезійна рольова у світі двох материків. Тут магічні королівства сусідять з імперією, що зробила ставку на технології.",
    "genres": ["fantasy"],
    "platform": "telegram",
    "ageLimit": "unknown",
    "recruitment": "unknown",
    "cover": {
      "url": "/images/posts/e36fe10bd48b9787a47d080e605b12de29228991-1024x1024.jpg",
      "alt": null,
      "dimensions": { "width": 1024, "height": 1024 }
    },
    "source": "/post/veloriya",
    "communityUrl": "https://t.me/rpveloria"
  }
  $group$::jsonb,
  true
);
