
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const approvedSetups = {
  graphql: {
    name: "GraphQL and Apollo Server",
    packages: ["graphql", "@apollo/server"],
    selection: "1",
  },
  postgres: {
    name: "PostgreSQL Node.js Driver",
    packages: ["pg"],
    selection: "2",
  },
  express: {
    name: "Express.js",
    packages: ["express"],
    selection: "3",
  },
};

export async function POST(request) {
  try {
    if (
      process.env.NODE_ENV !== "development" ||
      process.env.VERCEL
    ) {
      return NextResponse.json(
        {
          error:
            "Software setup is only available in the local development environment.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();

    const { requiredSoftware, aiPermission } = body;

    if (!Array.isArray(requiredSoftware)) {
      return NextResponse.json(
        { error: "Invalid software requirements." },
        { status: 400 }
      );
    }

    if (aiPermission !== "Allowed") {
      return NextResponse.json(
        {
          error:
            "Automatic setup blocked. Explicit AI permission is required.",
        },
        { status: 403 }
      );
    }

    const softwareText = requiredSoftware
      .map((item) => String(item).toLowerCase())
      .join(" ");

    const setups = [];

    if (
      softwareText.includes("graphql") ||
      softwareText.includes("apollo")
    ) {
      setups.push("graphql");
    }

    if (
      softwareText.includes("postgresql") ||
      softwareText.includes("postgres")
    ) {
      setups.push("postgres");
    }

    if (softwareText.includes("express")) {
      setups.push("express");
    }

    if (setups.length === 0) {
      return NextResponse.json(
        {
          error:
            "No supported software setup was identified.",
        },
        { status: 400 }
      );
    }

    const plans = setups.map((setup) => ({
      id: setup,
      name: approvedSetups[setup].name,
      packages: approvedSetups[setup].packages,
      selection: approvedSetups[setup].selection,
      command: `npm install --ignore-scripts ${approvedSetups[
        setup
      ].packages.join(" ")}`,
      status: "Awaiting Approval",
    }));

    return NextResponse.json({
      success: true,
      plans,
      activity: [
        {
          agent: "Permission Agent",
          message: "Reported AI permission passed the preliminary check.",
        },
        {
          agent: "Software Planning Agent",
          message: `${plans.length} supported software setup(s) identified.`,
        },
        {
          agent: "Validation Agent",
          message: "All proposed packages are on the approved allowlist.",
        },
        {
          agent: "Execution Agent",
          message: "Waiting for verified permission and local user approval.",
        },
      ],
    });
  } catch (error) {
    console.error("Software setup planning failed:", error.name);

    return NextResponse.json(
      { error: "Unable to prepare software setup." },
      { status: 500 }
    );
  }
}
