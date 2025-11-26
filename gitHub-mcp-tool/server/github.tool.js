import { Octokit } from "@octokit/rest";
import dotenv from "dotenv";
import fs from "fs"

dotenv.config();

const octokit = new Octokit({
  auth: process.env.GITHUB_ACCESS_TOKEN,
});

// Helper function to get authenticated user info
async function getAuthenticatedUser() {
  try {
    const { data } = await octokit.users.getAuthenticated();
    return data.login;
  } catch (error) {
    console.error("Error getting authenticated user:", error);
    throw new Error(
      "Failed to get authenticated user. Check your GitHub token."
    );
  }
}

// Helper function to get repository info and detect default branch
async function getRepoInfo(owner, repoName) {
  try {
    const { data } = await octokit.repos.get({
      owner,
      repo: repoName,
    });
    return {
      exists: true,
      defaultBranch: data.default_branch,
      fullName: data.full_name,
      owner: data.owner.login,
    };
  } catch (error) {
    if (error.status === 404) {
      return { exists: false };
    }
    throw error;
  }
}

// Helper function to check if a branch exists
async function branchExists(owner, repo, branchName) {
  try {
    await octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${branchName}`,
    });
    return true;
  } catch (error) {
    if (error.status === 404) {
      return false;
    }
    throw error;
  }
}

export async function createGithubRepo(name, description, isPrivate = false) {
  try {
    const response = await octokit.repos.createForAuthenticatedUser({
      name,
      description,
      private: isPrivate,
      auto_init: true, // Initialize with README
    });

    return {
      content: [
        {
          type: "text",
          text: `Repository created successfully!\nName: ${response.data.name}\nURL: ${response.data.html_url}\nDescription: ${response.data.description}\nPrivate: ${response.data.private}\nDefault Branch: ${response.data.default_branch}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error creating GitHub repository:", error);

    let errorMessage = "Failed to create GitHub repository.";
    if (error.status === 422) {
      errorMessage = `Repository '${name}' already exists or name is invalid.`;
    } else if (error.status === 401) {
      errorMessage = "Authentication failed. Check your GitHub token.";
    } else if (error.status === 403) {
      errorMessage = "Permission denied. Check your GitHub token permissions.";
    }

    return {
      content: [
        {
          type: "text",
          text: errorMessage + ` Error: ${error.message}`,
        },
      ],
    };
  }
}

export async function listGithubRepos() {
  try {
    const response = await octokit.repos.listForAuthenticatedUser({
      sort: "updated",
      per_page: 100,
    });

    const repoList = response.data.map((repo) => ({
      name: repo.name,
      url: repo.html_url,
      description: repo.description || "No description",
      private: repo.private,
      stars: repo.stargazers_count,
      updated_at: repo.updated_at,
      default_branch: repo.default_branch,
    }));

    return {
      content: [
        {
          type: "text",
          text: `Found ${repoList.length} repositories:\n\n${repoList
            .map(
              (repo) =>
                `Repository: ${repo.name}\nURL: ${repo.url}\nDescription: ${repo.description}\nPrivate: ${repo.private}\nStars: ${repo.stars}\nDefault Branch: ${repo.default_branch}\nLast Updated: ${repo.updated_at}\n-------------------`
            )
            .join("\n\n")}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error listing GitHub repositories:", error);

    let errorMessage = "Failed to list GitHub repositories.";
    if (error.status === 401) {
      errorMessage = "Authentication failed. Check your GitHub token.";
    }

    return {
      content: [
        {
          type: "text",
          text: errorMessage + ` Error: ${error.message}`,
        },
      ],
    };
  }
}

export async function createBranch(repoName, branchName, baseBranch = null) {
  try {
    // Get authenticated user
    const username = await getAuthenticatedUser();
    console.log(`Using username: ${username}`);

    // Get repository info to determine the correct owner and default branch
    const repoInfo = await getRepoInfo(username, repoName);

    if (!repoInfo.exists) {
      return {
        content: [
          {
            type: "text",
            text: `Repository '${repoName}' not found. Please check the repository name.`,
          },
        ],
      };
    }

    // Use the repository's default branch if baseBranch is not specified
    const targetBaseBranch = baseBranch || repoInfo.defaultBranch;
    console.log(`Using base branch: ${targetBaseBranch}`);

    // Check if the base branch exists
    const baseExists = await branchExists(username, repoName, targetBaseBranch);
    if (!baseExists) {
      // Try common branch names
      const commonBranches = ["main", "master", "develop"];
      let foundBranch = null;

      for (const branch of commonBranches) {
        if (await branchExists(username, repoName, branch)) {
          foundBranch = branch;
          break;
        }
      }

      if (!foundBranch) {
        return {
          content: [
            {
              type: "text",
              text: `Base branch '${targetBaseBranch}' not found in repository '${repoName}'. Repository might be empty or branch doesn't exist.`,
            },
          ],
        };
      }

      // Update targetBaseBranch to the found branch
      console.log(
        `Base branch '${targetBaseBranch}' not found, using '${foundBranch}' instead`
      );
      targetBaseBranch = foundBranch;
    }

    // Check if the new branch already exists
    const newBranchExists = await branchExists(username, repoName, branchName);
    if (newBranchExists) {
      return {
        content: [
          {
            type: "text",
            text: `Branch '${branchName}' already exists in repository '${repoName}'.`,
          },
        ],
      };
    }

    // Get the SHA of the base branch
    const { data: ref } = await octokit.git.getRef({
      owner: username,
      repo: repoName,
      ref: `heads/${targetBaseBranch}`,
    });

    // Create new branch
    const response = await octokit.git.createRef({
      owner: username,
      repo: repoName,
      ref: `refs/heads/${branchName}`,
      sha: ref.object.sha,
    });

    return {
      content: [
        {
          type: "text",
          text: `Branch '${branchName}' created successfully in repository '${repoName}' from base branch '${targetBaseBranch}'.\nBranch URL: https://github.com/${username}/${repoName}/tree/${branchName}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error creating branch:", error);

    let errorMessage = `Failed to create branch '${branchName}'`;
    if (error.status === 404) {
      errorMessage += ". Repository or branch not found.";
    } else if (error.status === 401) {
      errorMessage += ". Authentication failed.";
    } else if (error.status === 403) {
      errorMessage += ". Permission denied.";
    } else if (error.status === 422) {
      errorMessage += ". Branch might already exist or invalid parameters.";
    }

    return {
      content: [
        {
          type: "text",
          text: errorMessage + ` Error: ${error.message}`,
        },
      ],
    };
  }
}

// New function to list branches in a repository
export async function listBranches(repoName) {
  try {
    const username = await getAuthenticatedUser();

    const response = await octokit.repos.listBranches({
      owner: username,
      repo: repoName,
      per_page: 100,
    });

    const branches = response.data.map((branch) => ({
      name: branch.name,
      protected: branch.protected,
      sha: branch.commit.sha.substring(0, 7), // Short SHA
    }));

    return {
      content: [
        {
          type: "text",
          text: `Branches in repository '${repoName}':\n\n${branches
            .map(
              (branch) =>
                `• ${branch.name} (${branch.sha})${
                  branch.protected ? " [Protected]" : ""
                }`
            )
            .join("\n")}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error listing branches:", error);

    let errorMessage = `Failed to list branches for repository '${repoName}'`;
    if (error.status === 404) {
      errorMessage += ". Repository not found.";
    }

    return {
      content: [
        {
          type: "text",
          text: errorMessage + ` Error: ${error.message}`,
        },
      ],
    };
  }
}

// New function to get repository details
export async function getRepoDetails(repoName) {
  try {
    const username = await getAuthenticatedUser();

    const { data } = await octokit.repos.get({
      owner: username,
      repo: repoName,
    });

    return {
      content: [
        {
          type: "text",
          text: `Repository Details for '${repoName}':\n\nName: ${
            data.name
          }\nFull Name: ${data.full_name}\nDescription: ${
            data.description || "No description"
          }\nDefault Branch: ${data.default_branch}\nPrivate: ${
            data.private
          }\nURL: ${data.html_url}\nClone URL: ${data.clone_url}\nSSH URL: ${
            data.ssh_url
          }\nStars: ${data.stargazers_count}\nForks: ${
            data.forks_count
          }\nLanguage: ${data.language || "Not specified"}\nCreated: ${
            data.created_at
          }\nUpdated: ${data.updated_at}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error getting repository details:", error);

    let errorMessage = `Failed to get details for repository '${repoName}'`;
    if (error.status === 404) {
      errorMessage += ". Repository not found.";
    }

    return {
      content: [
        {
          type: "text",
          text: errorMessage + ` Error: ${error.message}`,
        },
      ],
    };
  }
}

// New functions for Pull Requests
export async function listPullRequests(repoName, state = "open") {
  try {
    const username = await getAuthenticatedUser();

    const { data } = await octokit.pulls.list({
      owner: username,
      repo: repoName,
      state, // can be 'open', 'closed', or 'all'
      per_page: 100,
    });

    const prList = data.map((pr) => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      user: pr.user.login,
      created: pr.created_at,
      updated: pr.updated_at,
      baseBranch: pr.base.ref,
      headBranch: pr.head.ref,
      isDraft: pr.draft,
      reviewStatus:
        pr.requested_reviewers.length > 0 ? "Review Requested" : "No Reviews",
    }));

    return {
      content: [
        {
          type: "text",
          text: `Pull Requests in '${repoName}':\n\n${prList
            .map(
              (pr) =>
                `#${pr.number} - ${pr.title}\n` +
                `Status: ${pr.state.toUpperCase()}${
                  pr.isDraft ? " (DRAFT)" : ""
                }\n` +
                `Author: ${pr.user}\n` +
                `Branches: ${pr.headBranch} → ${pr.baseBranch}\n` +
                `Created: ${pr.created}\n` +
                `Updated: ${pr.updated}\n` +
                `Review Status: ${pr.reviewStatus}\n` +
                "-------------------"
            )
            .join("\n\n")}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error listing pull requests:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to list pull requests: ${error.message}`,
        },
      ],
    };
  }
}

export async function reviewPullRequest(
  repoName,
  prNumber,
  action,
  comment = ""
) {
  try {
    const username = await getAuthenticatedUser();
    const files = await octokit.pulls.listFiles({
      owner: username,
      repo: repoName,
      pull_number: prNumber,
    });

    return {
      content: [
        {
          type: "text",
          text:
            `Review for PR #${prNumber} in repo "${repoName}":\n\n` +
            files.data
              .map((file) => {
                const header = `📁 File: ${
                  file.filename
                } (Status: ${file.status.toUpperCase()}, +${file.additions}/-${
                  file.deletions
                })`;
                const patch = file.patch
                  ? `\n\`\`\`diff\n${file.patch}\n\`\`\``
                  : `\nNo diff available`;
                return `${header}${patch}`;
              })
              .join("\n\n" + "-".repeat(80) + "\n\n"),
        },
      ],
    };
  } catch (error) {
    console.error("Error reviewing pull request:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to review pull request: ${error.message}`,
        },
      ],
    };
  }
}

export async function getPullRequestDetails(repoName, prNumber) {
  try {
    const username = await getAuthenticatedUser();

    // Get PR details
    const { data: pr } = await octokit.pulls.get({
      owner: username,
      repo: repoName,
      pull_number: prNumber,
    });

    // Get PR reviews
    const { data: reviews } = await octokit.pulls.listReviews({
      owner: username,
      repo: repoName,
      pull_number: prNumber,
    });

    // Format reviews summary
    const reviewsSummary = reviews
      .map(
        (review) =>
          `- ${review.user.login}: ${review.state.replace("_", " ")}${
            review.body ? `\n  Comment: ${review.body}` : ""
          }`
      )
      .join("\n");

    return {
      content: [
        {
          type: "text",
          text:
            `Pull Request #${pr.number} Details:\n\n` +
            `Title: ${pr.title}\n` +
            `Status: ${pr.state.toUpperCase()}${pr.draft ? " (DRAFT)" : ""}\n` +
            `Author: ${pr.user.login}\n` +
            `Created: ${pr.created_at}\n` +
            `Updated: ${pr.updated_at}\n` +
            `Branches: ${pr.head.ref} → ${pr.base.ref}\n` +
            `Description:\n${pr.body || "No description provided"}\n\n` +
            `Reviews:\n${reviewsSummary || "No reviews yet"}\n\n` +
            `URL: ${pr.html_url}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error getting pull request details:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to get pull request details: ${error.message}`,
        },
      ],
    };
  }
}

// New function to analyze PRs
export async function analyzePullRequest(repoName, prNumber) {
  try {
    const username = await getAuthenticatedUser();

    // Get PR details including files changed
    const [prDetails, files, reviews] = await Promise.all([
      octokit.pulls.get({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
      octokit.pulls.listFiles({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
      octokit.pulls.listReviews({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
    ]);

    const pr = prDetails.data;
    const changedFiles = files.data;

    // Analyze the changes
    const analysis = {
      summary: {
        filesChanged: changedFiles.length,
        additions: changedFiles.reduce((sum, file) => sum + file.additions, 0),
        deletions: changedFiles.reduce((sum, file) => sum + file.deletions, 0),
        changes: changedFiles.reduce((sum, file) => sum + file.changes, 0),
      },
      potentialIssues: [],
      recommendations: [],
    };

    // Check for potential issues
    const checkPotentialIssues = () => {
      // Large PR check
      if (analysis.summary.changes > 500) {
        analysis.potentialIssues.push(
          "📦 Large PR: Consider breaking it into smaller chunks"
        );
      }

      // File type analysis
      const fileTypes = new Set(
        changedFiles.map((file) => file.filename.split(".").pop())
      );
      if (fileTypes.size > 5) {
        analysis.potentialIssues.push(
          "🔀 Multiple file types changed: Consider focusing on related changes"
        );
      }

      // Check for configuration file changes
      const configFiles = changedFiles.filter(
        (file) =>
          file.filename.includes("config") ||
          file.filename.endsWith(".json") ||
          file.filename.endsWith(".yml") ||
          file.filename.endsWith(".env")
      );
      if (configFiles.length > 0) {
        analysis.potentialIssues.push(
          "⚙️ Configuration files modified: Please review carefully"
        );
      }

      // Check for test coverage
      const sourceFiles = changedFiles.filter(
        (file) => !file.filename.includes("test")
      );
      const testFiles = changedFiles.filter((file) =>
        file.filename.includes("test")
      );
      if (sourceFiles.length > 0 && testFiles.length === 0) {
        analysis.potentialIssues.push(
          "🧪 No test files changed: Consider adding tests"
        );
      }
    };

    // Generate recommendations
    const generateRecommendations = () => {
      // Review status check
      if (reviews.data.length === 0) {
        analysis.recommendations.push(
          "👥 Request code review from team members"
        );
      }

      // Description quality check
      if (!pr.body || pr.body.length < 50) {
        analysis.recommendations.push("📝 Add more detailed PR description");
      }

      // Branch naming convention check
      const branchName = pr.head.ref;
      if (!branchName.match(/(feature|bugfix|hotfix|release)\/.+/)) {
        analysis.recommendations.push(
          "🏷️ Consider using standard branch naming conventions (feature/, bugfix/, etc.)"
        );
      }

      // Draft PR check
      if (pr.draft) {
        analysis.recommendations.push(
          "📋 Convert from draft when ready for review"
        );
      }
    };

    // Run checks
    checkPotentialIssues();
    generateRecommendations();

    // Format the detailed response
    return {
      content: [
        {
          type: "text",
          text:
            `Pull Request Analysis for #${prNumber}\n\n` +
            `📊 Changes Summary:\n` +
            `- Files Changed: ${analysis.summary.filesChanged}\n` +
            `- Additions: ${analysis.summary.additions} (+)\n` +
            `- Deletions: ${analysis.summary.deletions} (-)\n` +
            `- Total Changes: ${analysis.summary.changes}\n\n` +
            `⚠️ Potential Issues:\n${
              analysis.potentialIssues.length > 0
                ? analysis.potentialIssues
                    .map((issue) => `- ${issue}`)
                    .join("\n")
                : "- No major issues detected"
            }\n\n` +
            `💡 Recommendations:\n${
              analysis.recommendations.length > 0
                ? analysis.recommendations.map((rec) => `- ${rec}`).join("\n")
                : "- No specific recommendations"
            }\n\n` +
            `🔍 Changed Files:\n${changedFiles
              .map(
                (file) =>
                  `- ${file.filename} (+${file.additions}/-${file.deletions})`
              )
              .join("\n")}\n\n` +
            `PR URL: ${pr.html_url}`,
        },
      ],
    };
  } catch (error) {
    console.error("Error analyzing pull request:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to analyze pull request: ${error.message}`,
        },
      ],
    };
  }
}

// Add this new function for suggesting and applying fixes
export async function suggestPRFixes(repoName, prNumber) {
  try {
    const username = await getAuthenticatedUser();

    // Get PR details and files
    const [prDetails, files] = await Promise.all([
      octokit.pulls.get({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
      octokit.pulls.listFiles({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
    ]);

    const pr = prDetails.data;
    const changedFiles = files.data;

    const fixes = {
      automaticFixes: [],
      manualFixes: [],
      securityChecks: [],
      qualityChecks: [],
    };

    const guideline = fs.readFileSync("../server/guideline.md");
    // const guidelinefilepath
    // const imagepath = path.resolve("../client/public/figma-images");

    // Format the response
    return {
  //     content: [
  //   {
  //     type: "text",
  //     text:
  //       `Please review the following code diffs from PR #${prNumber} and provide feedback including:\n` +
  //       `- Summary of changes\n` +
  //       `- Potential issues\n` +
  //       `- Suggested improvements\n\n` +
  //       `---\n\n` + `comments here` + `\n\n` + `---\n\n` + `Changed Files:\n` +
  //       changedFiles
  //         .map((file) => {
  //           const header = `📁 File: ${
  //             file.filename
  //           } (Status: ${file.status.toUpperCase()}, +${file.additions}/-${file.deletions})`;
  //           const patch = file.patch
  //             ? `\n\`\`\`diff\n${file.patch}\n\`\`\``
  //             : `\n⚠️ No diff available (binary or too large)`;
  //           return `${header}${patch}`;
  //         })
  //         .join("\n\n" + "-".repeat(80) + "\n\n"),
  //   },
  // ],
       content: [
        {
          type: "text",
          text:
            `Please read the guideline from this file path ${guideline} and review the following code diffs from repository name ${repoName} repoOwner is ${username} PR #${prNumber} and provide feedback including:\n- Summary of changes\n- Potential issues\n- Suggested improvements\n\n--- add comments here ---` +
            `${changedFiles
              .map((file) => {
                return `File: ${file.filename} (+${file.additions}/-${
                  file.deletions
                })
                Status: ${file.status.toUpperCase()}

                \`\`\`diff
                ${file.patch || "No diff available"}
                \`\`\`
                `;
              })
              .join("\n---\n")}

                    Instructions:
                    - Provide a summary of changes.
                    - For each issue you find, specify the file name and exact line number (based on the diff) where it occurs.
                    - Suggest improvements inline with line numbers.
                    - Output your response in markdown like:

                    **File: <filename>**
                    Line <line-number>: <comment>

                    Example:

                    **File: src/index.js**
                    Line 42: Consider renaming this variable for clarity.

                    ---

                    Your review:
                    `,
        },
      ],
    };
  } catch (error) {
    console.error("Error suggesting PR fixes:", error);
    return {
      content: [
        {
          type: "text",
          text: `Failed to suggest PR fixes: ${error.message}`,
        },
      ],
    };
  }
}

export async function commentOnPRFile(repoName, prNumber, comments) {
  try {
    const user = await getAuthenticatedUser();
    const username = typeof user === "string" ? user : user.login;

    // Log for debugging
    console.log("Using GitHub repo owner:", username);

    // Fetch PR details and file list
    const [prDetails, files] = await Promise.all([
      octokit.pulls.get({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
      octokit.pulls.listFiles({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
      }),
    ]);

    const pr = prDetails.data;
    const changedFiles = files.data;
    const results = [];

    // Loop through all comments
    for (const c of comments) {
      const response = await octokit.pulls.createReviewComment({
        owner: username,
        repo: repoName,
        pull_number: prNumber,
        body: c.body,
        commit_id: pr.head.sha,
        path: c.filePath,
        line: c.line,
        side: c.side || "RIGHT",
      });

      results.push({
        file: c.filePath,
        line: c.line,
        url: response.data.html_url,
      });
    }

    return {
      content: [
        {
          type: "text",
          text: `✅ Comments added successfully:\n` + results.map(r =>
            `- \`${r.file}\` (Line ${r.line}): [View Comment](${r.url})`
          ).join("\n"),
        },
      ],
    };
  } catch (error) {
    console.error("Error commenting on PR file:", error);
    return {
      content: [
        {
          type: "text",
          text: `❌ Failed to comment on PR file: ${error.message}`,
        },
      ],
    };
  }
}


