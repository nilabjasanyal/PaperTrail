class DocumentServiceError(Exception):
    """Base exception for document operations."""


class DocumentNotFoundError(DocumentServiceError):
    """The requested document does not exist."""


class DocumentVersionNotFoundError(DocumentServiceError):
    """The requested document version does not exist."""


class InvalidDocumentError(DocumentServiceError):
    """The document contains invalid or unsupported data."""


class DocumentArchivedError(DocumentServiceError):
    """The document is archived and cannot be modified."""


class VersionConflictError(DocumentServiceError):
    """The supplied base version is outdated."""

    def __init__(
        self,
        base_version: int,
        current_version: int,
    ) -> None:
        self.base_version = base_version
        self.current_version = current_version

        super().__init__(
            f"Version conflict: expected version "
            f"{base_version}, but current version "
            f"is {current_version}."
        )
